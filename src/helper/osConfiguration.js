const osConfiguration = new Object();


osConfiguration.detectOS = (ua = '') => {
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/windows/i.test(ua)) return 'Windows';
  if (/macintosh|mac os x/i.test(ua)) return 'MacOS';
  if (/linux/i.test(ua)) return 'Linux';
  if (/postmanruntime|postman/i.test(ua)) return "Postman"; 
  if (/android/i.test(ua)) return 'Android';
  return 'Unknown';
};

osConfiguration.detectDevice = (ua = '') => {
  ua = ua.toLowerCase();
  // true → Mobile, false → Desktop
  return /android|iphone|ipad|ipod/.test(ua);
};

module.exports = osConfiguration