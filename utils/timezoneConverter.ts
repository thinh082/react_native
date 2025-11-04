import airportTimezones from '../data/airportTimezones.json';

interface AirportTimezone {
  ma: string;
  ianaTimeZoneId: string;
}

/**
 * Lấy IANA timezone ID từ mã sân bay
 * @param maSanBay Mã sân bay (VD: "SGN", "HAN", "BKK")
 * @returns IANA timezone ID hoặc "Asia/Ho_Chi_Minh" nếu không tìm thấy
 */
export function getTimezoneByAirportCode(maSanBay: string): string {
  const timezones = airportTimezones as AirportTimezone[];
  const airport = timezones.find(tz => tz.ma === maSanBay.toUpperCase());
  return airport?.ianaTimeZoneId || "Asia/Ho_Chi_Minh"; // Default to Vietnam timezone
}

/**
 * Lookup table cho timezone offsets (giờ so với UTC)
 * Các giá trị này là cố định và không thay đổi theo DST
 */
const TIMEZONE_OFFSETS: { [key: string]: number } = {
  'Asia/Ho_Chi_Minh': 7,      // Vietnam (UTC+7)
  'Asia/Bangkok': 7,          // Thailand (UTC+7)
  'Asia/Hong_Kong': 8,        // Hong Kong (UTC+8)
  'Asia/Tokyo': 9,            // Japan (UTC+9)
  'Asia/Seoul': 9,            // South Korea (UTC+9)
  'Asia/Kuala_Lumpur': 8,     // Malaysia (UTC+8)
  'Asia/Singapore': 8,        // Singapore (UTC+8)
  'Asia/Taipei': 8,           // Taiwan (UTC+8)
};

/**
 * Tính offset (giờ) của timezone so với UTC
 * @param timezone IANA timezone ID (VD: "Asia/Ho_Chi_Minh")
 * @returns Offset tính bằng giờ (VD: 7 cho UTC+7)
 */
function getTimezoneOffset(timezone: string): number {
  // Nếu có trong lookup table, trả về ngay
  if (TIMEZONE_OFFSETS[timezone]) {
    return TIMEZONE_OFFSETS[timezone];
  }
  
  // Nếu không có, thử tính toán động (có thể không chính xác 100% do DST)
  try {
    const now = new Date();
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
    const localTime = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    const offsetMs = localTime.getTime() - utcTime;
    const offsetHours = offsetMs / (1000 * 60 * 60);
    return Math.round(offsetHours);
  } catch (error) {
    console.error('Error calculating timezone offset:', error);
    // Default to Vietnam timezone (UTC+7)
    return 7;
  }
}

/**
 * Format thời gian UTC sang múi giờ của sân bay
 * @param utcDateTimeString Chuỗi datetime UTC (VD: "2024-01-01T10:00:00Z")
 * @param maSanBay Mã sân bay
 * @param options Options cho format (locale, hour12, etc.)
 * @returns Chuỗi thời gian đã format theo timezone của sân bay
 */
export function formatTimeByAirport(
  utcDateTimeString: string, 
  maSanBay: string,
  options?: {
    locale?: string;
    hour12?: boolean;
    hour?: '2-digit' | 'numeric';
    minute?: '2-digit' | 'numeric';
  }
): string {
  try {
    // Đảm bảo string có 'Z' ở cuối để parse đúng UTC
    let utcString = utcDateTimeString;
    if (!utcString.endsWith('Z') && !utcString.includes('+') && !utcString.includes('-', 10)) {
      // Nếu không có timezone indicator, thêm 'Z' để đảm bảo parse là UTC
      utcString = utcString.endsWith('Z') ? utcString : utcString + 'Z';
    }
    
    const utcDate = new Date(utcString);
    
    // Validate date
    if (isNaN(utcDate.getTime())) {
      console.error('Invalid date string:', utcDateTimeString);
      throw new Error('Invalid date string');
    }
    
    const timezone = getTimezoneByAirportCode(maSanBay);
    
    // Debug logging
    console.log(`🕐 Format time for airport ${maSanBay}:`, {
      originalString: utcDateTimeString,
      normalizedString: utcString,
      utcDate: utcDate.toISOString(),
      timezone: timezone
    });
    
    // Lấy UTC hours và minutes
    const utcHours = utcDate.getUTCHours();
    const utcMinutes = utcDate.getUTCMinutes();
    
    // Tính offset của timezone
    const offsetHours = getTimezoneOffset(timezone);
    
    // Tính giờ local sau khi cộng offset
    let localHours = utcHours + offsetHours;
    let localMinutes = utcMinutes;
    
    // Xử lý overflow (nếu giờ > 24 hoặc < 0)
    if (localHours >= 24) {
      localHours = localHours - 24;
    } else if (localHours < 0) {
      localHours = localHours + 24;
    }
    
    // Format thành string
    const hour = Math.floor(localHours).toString().padStart(2, '0');
    const minute = localMinutes.toString().padStart(2, '0');
    
    const result = `${hour}:${minute}`;
    
    console.log(`✅ Formatted time: ${result} (UTC ${utcHours}:${utcMinutes.toString().padStart(2, '0')} + ${offsetHours}h = ${result})`);
    
    return result;
  } catch (error) {
    console.error('Error formatting time by airport:', error, {
      utcDateTimeString,
      maSanBay
    });
    // Fallback: format UTC time
    try {
      const date = new Date(utcDateTimeString);
      const hour = date.getUTCHours().toString().padStart(2, '0');
      const minute = date.getUTCMinutes().toString().padStart(2, '0');
      return `${hour}:${minute}`;
    } catch {
      return '--:--';
    }
  }
}

