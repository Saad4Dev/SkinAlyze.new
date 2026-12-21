import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readdir, readFile } from "node:fs/promises";
const a = "00000000-0000-0000-0000-000000000001",
  b = "00000000-0000-0000-0000-000000000002";
test("PostgreSQL migration, real RLS ownership, relationships, history, quotas and cascade deletion", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
 create table auth.users(id uuid primary key,raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 grant usage on schema public,auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;
 alter default privileges in schema public grant select,insert,update,delete on tables to authenticated,anon;`);
    for (const migration of (await readdir("supabase/migrations"))
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      await db.exec(await readFile(`supabase/migrations/${migration}`, "utf8"));
    }
    await db.exec(
      `insert into auth.users values('${a}','{"name":"Alice"}'),('${b}','{"name":"Bob"}');`,
    );
    const adminProfiles = await db.query(
      "select name from profiles order by name",
    );
    assert.deepEqual(adminProfiles.rows, [{ name: "Alice" }, { name: "Bob" }]);
    await db.exec(
      `set role authenticated; select set_config('request.jwt.claim.sub','${a}',false);`,
    );
    assert.equal((await db.query("select * from profiles")).rows.length, 1);
    await db.exec(
      `select update_profile('Alice','Dry',array['Hydration']); select set_preference('care-week','2'::jsonb);`,
    );
    await db.exec(`insert into products(user_id,id,name,category) values('${a}','p1','My cleanser','Cleanser');
 insert into daily_logs(user_id,date,condition,water,sleep,stress,diet) values('${a}',current_date,'Clear',6,8,'Low','Balanced');
 insert into goals(user_id,id,name,current,target) values('${a}','g1','My habit',0,7);
 update goals set current=1 where id='g1';
 insert into routine_completions(user_id,product_id,date,period,completed) values('${a}','p1',current_date,'Morning',true);`);
    assert.equal(
      (await db.query("select * from goal_progress")).rows.length,
      2,
    );
    await assert.rejects(
      db.exec(
        `insert into products(user_id,id,name,category) values('${b}','intrusion','No','Cleanser')`,
      ),
    );
    await assert.rejects(
      db.exec(
        `insert into routine_completions(user_id,product_id,date,period,completed) values('${a}','missing',current_date,'Evening',true)`,
      ),
    );
    await assert.rejects(
      db.exec(`update profiles set user_id='${b}' where user_id='${a}'`),
    );
    await db.exec(`select set_config('request.jwt.claim.sub','${b}',false);`);
    for (const table of [
      "products",
      "daily_logs",
      "goals",
      "goal_progress",
      "routine_completions",
      "skin_concerns",
    ])
      assert.equal(
        (await db.query(`select * from ${table}`)).rows.length,
        0,
        table,
      );
    assert.equal(
      (
        await db.query(
          `update products set name='hacked' where user_id='${a}' returning *`,
        )
      ).rows.length,
      0,
    );
    assert.equal(
      (
        await db.query(
          `delete from daily_logs where user_id='${a}' returning *`,
        )
      ).rows.length,
      0,
    );
    await db.exec(`select set_config('request.jwt.claim.sub','${a}',false);`);
    assert.equal(
      (await db.query("delete from profiles returning *")).rows.length,
      0,
      "profile delete must require admin account flow",
    );
    await assert.rejects(
      db.exec(`insert into analyses(user_id,notes) values('${a}','bypass')`),
      "direct image record mutation denied",
    );
    await db.exec(`delete from products where id='p1'`);
    assert.equal(
      (await db.query("select * from routine_completions")).rows.length,
      0,
    );
    await db.exec(
      `reset role; update request_limits set requests=180 where user_id='${a}' and bucket='mutation'; set role authenticated;`,
    );
    await assert.rejects(
      db.exec(`update goals set current=2 where id='g1'`),
      /rate limit/,
    );
    await db.exec(`reset role; delete from request_limits;
 insert into products(user_id,id,name,category) select '${a}','q'||n,'Item','Cleanser' from generate_series(1,100)n;`);
    await assert.rejects(
      db.exec(
        `insert into products(user_id,id,name,category) values('${a}','q101','Over quota','Cleanser')`,
      ),
      /quota/,
    );
    await db.exec(
      `set role anon; select set_config('request.jwt.claim.sub','',false);`,
    );
    assert.equal((await db.query("select * from products")).rows.length, 0);
    await assert.rejects(db.exec(`select consume_request('read')`));
    await db.exec(`reset role; delete from auth.users where id='${a}';`);
    assert.equal((await db.query("select * from goals")).rows.length, 0);
    assert.equal(
      (await db.query("select * from goal_progress")).rows.length,
      0,
    );
    assert.equal((await db.query("select * from products")).rows.length, 0);
  } finally {
    await db.close();
  }
});
