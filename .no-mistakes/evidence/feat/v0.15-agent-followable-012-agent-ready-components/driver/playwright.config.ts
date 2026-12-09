import base from '../playwright.config';
export default {...base,testDir:'../e2e',webServer:undefined,use:{...base.use,baseURL:'http://127.0.0.1:5189'},reporter:[['list'],['json',{outputFile:'~/.no-mistakes/evidence/01M9ED8JBTP1M9XCAXC87P2NC8/builder-playwright.json'}]],outputDir:'~/.no-mistakes/evidence/01M9ED8JBTP1M9XCAXC87P2NC8/builder-test-results'};
