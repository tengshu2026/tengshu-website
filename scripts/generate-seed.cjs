/* eslint-disable @typescript-eslint/no-require-imports, @next/next/no-assign-module-variable */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function loadTs(file) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 });
  const module = { exports: {} };
  vm.runInNewContext(`(function(exports, require, module){${js}\n})(module.exports, require, module)`, { module, require, exports: module.exports });
  return module.exports;
}
const mock = loadTs('lib/mock-data.ts');
const shop = loadTs('lib/shop-data.ts');
function q(value) { return value == null ? 'NULL' : `'${String(value).replaceAll("'", "''")}'`; }
function json(value) { return `${q(JSON.stringify(value))}::jsonb`; }
const inserts = [];
for (const [i,p] of mock.products.entries()) inserts.push(`('${p.id}','catalog',${q(p.name)},${q(p.category)},${q(p.categoryLabel)},${q(p.tagline)},${q(p.description)},${q(p.applications)},${!!p.featured},${p.isPublished},${json(p.specs)},NULL,NULL,NULL,${q(p.image)},${i+1})`);
for (const [i,p] of shop.shopProducts.entries()) inserts.push(`('shop-${String(i+1).padStart(2,'0')}','shop',${q(p.name)},${q(p.category)},${q(p.category)},NULL,NULL,NULL,false,true,'[]'::jsonb,${q(p.price)},${q(p.selling)},${q(p.scene)},${q(p.image)},${i+1})`);
const sql = [
'-- Idempotent content seed. Existing rows with these IDs are refreshed from the current mock data.',
'insert into public.products (id,kind,name,category,category_label,tagline,description,applications,featured,is_published,specs,price,selling,scene,image,sort_order) values',
inserts.join(',\n'),
'on conflict (id) do update set kind=excluded.kind,name=excluded.name,category=excluded.category,category_label=excluded.category_label,tagline=excluded.tagline,description=excluded.description,applications=excluded.applications,featured=excluded.featured,is_published=excluded.is_published,specs=excluded.specs,price=excluded.price,selling=excluded.selling,scene=excluded.scene,image=excluded.image,sort_order=excluded.sort_order,updated_at=now();',
'',
'insert into public.solutions (id,number,name,english,image,intro,pain,answer,value,sort_order) values',
mock.solutions.map((s,i)=>`(${q(s.id)},${q(s.number)},${q(s.name)},${q(s.english)},${q(s.image)},${q(s.intro)},${q(s.pain)},${q(s.answer)},${q(s.value)},${i+1})`).join(',\n'),
'on conflict (id) do update set number=excluded.number,name=excluded.name,english=excluded.english,image=excluded.image,intro=excluded.intro,pain=excluded.pain,answer=excluded.answer,value=excluded.value,sort_order=excluded.sort_order,updated_at=now();',
'',
`insert into public.site_info (id,company_name,brand_name,home_slogan,home_intro,company_intro,vision,phone,email,address) values ('main',${q(mock.siteInfo.companyName)},${q(mock.siteInfo.brandName)},${q(mock.siteInfo.homeSlogan)},${q(mock.siteInfo.homeIntro)},${q(mock.siteInfo.companyIntro)},${q(mock.siteInfo.vision)},${q(mock.siteInfo.phone)},${q(mock.siteInfo.email)},${q(mock.siteInfo.address)}) on conflict (id) do update set company_name=excluded.company_name,brand_name=excluded.brand_name,home_slogan=excluded.home_slogan,home_intro=excluded.home_intro,company_intro=excluded.company_intro,vision=excluded.vision,phone=excluded.phone,email=excluded.email,address=excluded.address,updated_at=now();`,
'-- No admin account is seeded: create an administrator later with a strong password hash from the private admin backend.'
].join('\n');
fs.writeFileSync(path.join(root,'sql/002_seed.sql'), sql, 'utf8');
console.log('Generated SQL seed for', mock.products.length, 'catalog products,', shop.shopProducts.length, 'shop products,', mock.solutions.length, 'solutions and one site_info row.');

