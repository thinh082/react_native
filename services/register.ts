import api from "./api"

export interface RegisterRespone{
    statusCode :number,
    message:string
}
export async function RegisterHandle(email:string,soDienThoai:string,matKhau:string,xacNhanMatKhau:string) : Promise<RegisterRespone>{
    const respone = await api.post<RegisterRespone>("/api/XacThucTaiKhoan/DangKy",{email,soDienThoai,matKhau,xacNhanMatKhau});
    return respone.data;
}