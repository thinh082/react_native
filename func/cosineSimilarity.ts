export default function cosineSimilarity (a:string,b:string):number{
    const wordA = a.toLowerCase().split(/\s+/);
    const wordB = b.toLowerCase().split(/\s+/);
    
    //
    const allWords = Array.from(new Set([...wordA,...wordB]));
    //
    const vectorA = allWords.map((word)=>wordA.filter((w)=>w === word).length);
    const vectorB = allWords.map((word)=>wordB.filter((w)=>w === word).length);
    // tính tích vô hướng
    const dotProduct = vectorA.reduce((sum,val,i) => sum+val*vectorB[i],0);
    // tính độ dài vector
    const magnitudeA = Math.sqrt(vectorA.reduce((sum,val)=>sum+val*val,0));
    const magnitedeB = Math.sqrt(vectorB.reduce((sum,val)=>sum+val*val,0));

    if(magnitudeA === 0 || magnitedeB === 0){
        return 0;
    }
    return dotProduct / (magnitudeA*magnitedeB);
}