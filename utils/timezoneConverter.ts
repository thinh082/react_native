import airportTimezones from '../data/airportTimezones.json';

interface AirportTimezone {
  ma: string;
  ianaTimeZoneId: string;
}

export function getTimezoneByAirportCode(maSanBay: string): string {
  const timezones = airportTimezones as AirportTimezone[];
  const airport = timezones.find(tz => tz.ma === maSanBay.toUpperCase());
  return airport?.ianaTimeZoneId || "Asia/Ho_Chi_Minh"; 
}

const TIMEZONE_OFFSETS: { [key: string]: number } = {
  'Asia/Ho_Chi_Minh': 7,      
  'Asia/Bangkok': 7,          
  'Asia/Hong_Kong': 8,        
  'Asia/Tokyo': 9,            
  'Asia/Seoul': 9,            
  'Asia/Kuala_Lumpur': 8,     
  'Asia/Singapore': 8,        
  'Asia/Taipei': 8,           
};


function getTimezoneOffset(timezone: string): number {
  // Nếu có trong lookup table, trả về ngay
  if (TIMEZONE_OFFSETS[timezone]) {
    return TIMEZONE_OFFSETS[timezone];
  }
  

  try {
    const now = new Date(); // này lấy ngày theo utc local á
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60 * 1000); // lấy giây từ 1-1-1990 + 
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

