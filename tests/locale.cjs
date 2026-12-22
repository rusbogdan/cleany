const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const fs = require('node:fs');
(async()=>{
  fs.mkdirSync('out',{recursive:true});
  const profile=fs.mkdtempSync('out/locale-');
  async function run(tags,check){
    const browser=await chromium.launchPersistentContext(profile,{offline:true});
    try {
      const page=await browser.newPage();
      await page.addInitScript(tags=>window.cleanyAndroidLocales=tags,tags);
      await page.goto(pathToFileURL('web/index.html').href);
      await page.waitForSelector('.tool');
      await check(page,()=>page.getAttribute('html','lang'));
    } finally { await browser.close(); }
  }
  const toggle=async p=>{await p.click('#settings');await p.locator('.row button').last().click()};
  await run(['de','ro-MD','en'],async(p,lang)=>{
    assert.equal(await lang(),'ro');
    assert.deepEqual(await p.evaluate(()=>[...Book.scenes,...Book.tools,...Book.worlds].filter(i=>i.name.length!==2||!i.name.every(Boolean))),[]);
  });
  await run(['fr'],async(p,lang)=>{
    assert.equal(await lang(),'en');
    await toggle(p);assert.equal(await lang(),'ro');
  });
  let legacy;
  await run(['en'],async(p,lang)=>{
    assert.equal(await lang(),'ro');
    await p.click('#home');await p.click('[data-job="1"]');
    await p.waitForFunction(()=>JSON.parse(localStorage['cleany-v1']).room===1);
    legacy=await p.evaluate(()=>{
      const data=JSON.parse(localStorage['cleany-v1']);
      data.music=data.sound=false;
      data.saves[0].star=true;
      data.saves[0].percent=100;
      data.saves[0].marks=data.saves[0].marks.map(s=>'2'.repeat(s.length));
      data.saves[1].tool=1;
      data.saves[1].marks[0]='2'+data.saves[1].marks[0].slice(1);
      localStorage['cleany-v1']=JSON.stringify(data);
      localStorage.removeItem('cleany:language');
      return data;
    });
  });
  await run(['en'],async(p,lang)=>{
    assert.equal(await lang(),'ro');
    const data=await p.evaluate(()=>JSON.parse(localStorage['cleany-v1']));
    assert.deepEqual(data,legacy);
    assert.equal(await p.getAttribute('#tune','aria-pressed'),'false');
    await toggle(p);
    await p.locator('.row button').last().click();
    assert.equal(await p.locator('.row button').last().textContent(),'System');
    await p.getByText('Privacy',{exact:true}).click();
    assert.match(await p.textContent('#content'),/office@timel.es/);
  });
  await run(['ro'],async(p,lang)=>assert.equal(await lang(),'ro'));
  await run(['en'],async(p,lang)=>assert.equal(await lang(),'en'));
  fs.rmSync(profile,{recursive:true});
  console.log('PASS 6 process launches including legacy progress, manual override and System');
})().catch(e=>{console.error(e);process.exitCode=1});
