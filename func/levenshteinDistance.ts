export default function levenshteinDistance (a:string,b:string):number{
    const lenA = a.length;
    const lenB = b.length;

    // tạo ma trận
    const dp : number[][] = Array.from({length:lenA+1},()=>Array(lenB+1).fill(0));
    
    // khởi tạo hàng đầu tiên
    for(let i=0;i<= lenA;i++){
        dp[i][0]= i ;  //
        
    }
    for(let j = 0;j<=lenB;j++){
        dp[0][j] = j;
        }

    for(let i=1;i<=lenA;i++){
        for(let j=1;j<=lenB;j++){
            if(a[i-1] === b[j-1]){
                // ký  tự giống nhau => không cần chỉnh
                dp[i][j] = dp[i-1][j-1];
            }else{
                // thêm, xóa , thay thế
                dp[i][j] = Math.min(
                    dp[i-1][j] +1, // xoá ký tự từ A
                    dp[i][j-1]+1, // thêm ký tự từ A
                    dp[i-1][j-1] + 1 // thay thế ký tự từ B
                )
            }
        }
    }
    return dp[lenA][lenB];
}