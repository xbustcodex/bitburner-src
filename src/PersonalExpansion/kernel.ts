// Compiled Rust kernel is injected by the Windows build; fallback keeps the browser build usable.
import { baseStrength, setSimulationKernel } from "./engine";
import { kernelBytes } from "./kernel.generated";
type Kernel=(a:number,b:number,c:number,d:number,e:number,f:number,g:number)=>number;
let pending:Promise<boolean>|undefined;
export function loadKernel():Promise<boolean>{
  if(!pending)pending=(async()=>{
    if(!kernelBytes)return false;
    try{
      const bytes=Uint8Array.from(atob(kernelBytes),c=>c.charCodeAt(0));
      const value=await WebAssembly.instantiate(bytes);
      const candidate=value.instance.exports.frontier_strength;
      if(typeof candidate!=="function")return false;
      const fn=candidate as Kernel;
      const sample:[number,number,number,number,number,number,number]=[20,10,10,10,10,10,24];
      if(fn(...sample)!==baseStrength(...sample))return false;
      setSimulationKernel(fn);return true;
    }catch{return false;}
  })();
  return pending;
}
