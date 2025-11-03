import api from "./api"

export interface LoginRespone{
    statusCode :number,
    message:string,
    token:string,
    loaiTaiKhoan?: number
}
export interface O2AuthRespone{
    statusCode :number,
    message:string,
    url:string
}
export async function LoginHandle(TaiKhoan:string,MatKhau:string) : Promise<LoginRespone>{
    const respone = api.post<LoginRespone>("/api/XacThucTaiKhoan/dangnhap",{TaiKhoan,MatKhau});
    return (await respone).data;
}
export async function LoginGoole(state:string) : Promise<O2AuthRespone>{
    const respone = api.get<O2AuthRespone>(`/api/XacThucTaiKhoan/Create_url_google?state=${state}`);
    return (await respone).data;
}
export async function LoginFacebook(state:string) : Promise<O2AuthRespone>{
    const respone = api.get<O2AuthRespone>(`/api/XacThucTaiKhoan/Create_url_facebook?state=${state}`);
    return (await respone).data;
}
export async function LoginZalo(state:string) : Promise<O2AuthRespone>{
    const respone = api.get<O2AuthRespone>(`/api/XacThucTaiKhoan/Create_url_zalo?state=${state}`);
    return (await respone).data;
}

