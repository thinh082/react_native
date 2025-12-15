export type RootStackParamList = {
  Auth:undefined;
  Main: undefined;
  Admin: undefined;
};
export type AuthStackParamList = {
  DangKy : undefined;
  DangNhap: undefined;
  QuenMatKhau : undefined;
}
export type MainStackParamList = {
  MainTab: undefined;
};
export type MainTabParamList = {
  flight:undefined;
  Home: undefined;
  ThongBao: undefined;
  PhieuGiamGia: undefined;
  Profile: undefined;
};
export type AdminStackParamList = {
  AdminHome: undefined;
  QuanLyPhieuGiamGia: undefined;
  QRScanner: undefined;
  QuanLyDoanhThu:undefined;
  QuanLyChuyenBay:undefined;
  QuanLyNguoiDung:undefined;
};
export type QuenMatKhauStackParamList = {
  QuenMatKhau1: undefined;
  QuenMatKhau2: { email: string; };
  QuenMatKhau3: { email: string };
};
export type ProfileStackParamList = {
  ThongTinCaNhan: undefined;
  CapNhatThongTin : undefined;
  XacNhanEmail : undefined;
  DichVu: undefined;
  ChiTietDichVu: { idDichVu: number; loaiDichVu: number };
  ThanhToan:undefined;
  UI_Card:undefined;
  CapNhatThongTinMenu: undefined;
  UI_Passport: undefined;
}
export type ThongBaoStackParamList = {
  thongBao:undefined;
  chiTietThongBao:{id:number}
}
export type HotelStackParamList ={
  hotel:undefined;
  detail_hotel:{id:number};
  thanhToan: {id:number}
}
export type FlightStackParamList = {
  Test: undefined;
  Test2: {
    IdLoaiVe: number;
    IdHangBay: number;
    MaSanBayDi: string;
    MaSanBayDen: string;
    NgayDi: string;
    GiaMin: number;
    GiaMax: number;
    idTienNghi?: string;
  };
  Test3: undefined;
  GheNgoi: {
    idTuyenBay: number;
    idChuyenBay: number;
    idLichBay: number;
    chuyenBayInfo: {
      hangBay: string;
      sanBayDi: string;
      sanBayDen: string;
      thoiGianDi: string;
      thoiGianDen: string;
      maSanBayDi?: string;
      maSanBayDen?: string;
      gia?: number;
    };
    idLoaiVe: number;
  };
  ThanhToanFlight: {
    idChuyenBay: number;
    idTuyenBay: number;
    idLichBay: number;
    maSanBayDi: string;
    maSanBayDen: string;
    thoiGianDi: string;
    thoiGianDen: string;
    selectedSeats: { id: number; soGhe: string; gia: number }[];
    giaLichBay?: number;
  };
};