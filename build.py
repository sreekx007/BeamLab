from pathlib import Path
import json
p=Path(__file__).parent
data="const CONTRACTS="+json.dumps({k:json.loads((p/'contracts'/f'{k}.schema.json').read_text()) for k in ('model','mesh','result') } | {'physical':json.loads((p/'contracts/physical-static.schema.json').read_text()), 'modal':json.loads((p/'contracts/physical-modal.schema.json').read_text()), 'transient':json.loads((p/'contracts/physical-transient.schema.json').read_text()), 'transientSettings':json.loads((p/'contracts/transient-settings.schema.json').read_text())})+";\nconst FIXTURE="+json.dumps({k:(p/'fixtures'/f'{k}.json').read_text() for k in ('model','mesh','history')})+";"
# Preserve verified CommonJS sources unchanged. Embed their existing browser globals or a scoped require facade.
physical="\n".join((p/'src'/f).read_text() for f in ('elastic-element.js','frame-transform.js','static-assembly.js','static-solver.js'))
def scoped(name,path,imports):
    mapping="{"+",".join(json.dumps(k)+":"+v for k,v in imports.items())+"}"
    return f"\nconst {name}=(()=>{{const module={{exports:{{}}}},deps={mapping};const require=k=>{{if(!Object.hasOwn(deps,k))throw Error('Unknown embedded dependency '+k);return deps[k]}};\n"+(p/'src'/path).read_text()+"\nreturn module.exports;})();\n"
physical+=scoped("BeamSectionRecovery","results/recovery/section-forces.js",{"../../core.js":"BeamCore","../../frame-transform.js":"BeamFrameTransform","../../elastic-element.js":"ElasticBeamElement"})
physical+=scoped("BeamPhysicalStore","results/store/physical-static.js",{"../../core.js":"BeamCore"})
physical+=scoped("BeamStaticRun","run/static-run.js",{"../core.js":"BeamCore","../static-solver.js":"BeamStaticSolver","../results/recovery/section-forces.js":"BeamSectionRecovery","../results/store/physical-static.js":"BeamPhysicalStore"})
physical+=scoped("BeamStaticView","ui/viewer/static-view.js",{"../../core.js":"BeamCore"})
physical+=scoped("BeamMass","physics/beam-mass.js",{})
physical+=scoped("BeamDynamicAssembly","analysis/dynamic-assembly.js",{"../core.js":"BeamCore","../static-assembly.js":"BeamStaticAssembly","../frame-transform.js":"BeamFrameTransform","../physics/beam-mass.js":"BeamMass"})
physical+=scoped("BeamModalSolver","numerics/modal-solver.js",{"../analysis/dynamic-assembly.js":"BeamDynamicAssembly"})
physical+=scoped("BeamModalStore","results/store/physical-modal.js",{"../../core.js":"BeamCore"})
physical+=scoped("BeamModalRun","run/modal-run.js",{"../core.js":"BeamCore","../numerics/modal-solver.js":"BeamModalSolver","../results/store/physical-modal.js":"BeamModalStore"})
physical+=scoped("BeamModalView","ui/viewer/modal-view.js",{"../../core.js":"BeamCore","./static-view.js":"BeamStaticView"})
s=(p/'src/shell.html').read_text().replace('/*__DATA__*/',data).replace('/*__CORE__*/',(p/'src/core.js').read_text()).replace('/*__PHYSICAL__*/',physical).replace('/*__APP__*/',(p/'src/app.js').read_text())
(p/'index.html').write_text(s)
# Workbench page uses the exact same verified solver and schemas as the legacy UI.
workbench_physical=physical+scoped('BeamNewmark','numerics/newmark.js',{})+scoped('BeamTransientRun','run/transient-run.js',{'../core.js':'BeamCore','../analysis/dynamic-assembly.js':'BeamDynamicAssembly','../numerics/newmark.js':'BeamNewmark'})
(p/'workbench'/'runtime.js').write_text(data+"\n"+(p/'src/core.js').read_text()+"\n"+workbench_physical+"\nglobalThis.BeamLabRuntime=Object.freeze({C:BeamCore,S:CONTRACTS,Static:BeamStaticRun,Modal:BeamModalRun,StaticView:BeamStaticView,ModalView:BeamModalView,DynamicAssembly:BeamDynamicAssembly,Transient:BeamTransientRun});\n")
