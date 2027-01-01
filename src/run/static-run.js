// W2.6 composition root: accepted physical result separate from manufactured history.
"use strict";
const C=require('../core.js'),B=require('../static-solver.js'),R=require('../results/recovery/section-forces.js'),Store=require('../results/store/physical-static.js');
async function run(modelText,S){
 const meshText=await C.makeMesh(modelText,S),options={loadInterpretation:R.INTERPRETATION};
 const sol=await B.solve(modelText,meshText,S,options),solutionText=C.serialize(sol);
 const rec=await R.recover(modelText,meshText,solutionText,S,options),recoveryText=C.serialize(rec);
 const snapshot=await Store.makeSnapshot(modelText,meshText,solutionText,recoveryText,S);
 return Object.freeze({modelText,meshText,solutionText,recoveryText,snapshot});
}
module.exports=Object.freeze({run});
