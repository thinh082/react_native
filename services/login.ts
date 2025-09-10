import api from "./api"

export interface LoginRespone{
    statusCode :number,
    message:string
}
export async function LoginHandle(Email:string,MatKhau:string) : Promise<LoginRespone>{
    const respone = api.post<LoginRespone>("/api/XacThucTaiKhoan/DangNhap", null, {
  params: { Email, MatKhau },
});
    return (await respone).data;
}