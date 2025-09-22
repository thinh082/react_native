export type RootStackParamList = {
  Auth:undefined;
  Main: undefined;
};
export type AuthStackParamList = {
  DangKy : undefined;
  DangNhap: undefined;
  QuenMatKhau : undefined;
}
export type MainStackParamList = {
  Home:undefined;
  Setting:undefined;
  Profile:undefined;
}
export type QuenMatKhauStackParamList = {
  QuenMatKhau1: undefined;
  QuenMatKhau2: { email: string; socccd: string };
  QuenMatKhau3: { email: string };
};