export default function jaccardIndex (a:string,b:string) : number{
    const setA = new Set(a.toLowerCase().split(/\s+/));
    const setB = new Set(b.toLowerCase().split(/\s+/));

    // 
    const intersection = [...setA].filter((word)=>setB.has(word));
    //
    const union = new Set([...setA,...setB]);
    //
    return intersection.length / union.size;
}