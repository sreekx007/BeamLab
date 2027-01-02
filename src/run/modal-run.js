'use strict';
const C=require('../core.js'),M=require('../numerics/modal-solver.js'),Store=require('../results/store/physical-modal.js');
async function run(modelText,S,form='consistent'){let meshText=await C.makeMesh(modelText,S),solutionText=C.serialize(await M.solve(modelText,meshText,S,form)),snapshot=await Store.makeSnapshot(modelText,meshText,solutionText,S);return Object.freeze({modelText,meshText,solutionText,snapshot})}
module.exports=Object.freeze({run});
