const KEYS = "name phone otp send verify title desc town ward address pin locate submit logout district category done".split(" ");
const TEXT = {
  en: "Your name|Mobile number (10 digits)|Enter OTP|Send OTP|Verify|Title|Describe the problem|City / town / village|Ward number|House, street, landmark|PIN code|Use my live location|Submit|Log out|Select district|Select category|Submitted!",
  kn: "ನಿಮ್ಮ ಹೆಸರು|ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (10 ಅಂಕಿ)|ಒಟಿಪಿ ನಮೂದಿಸಿ|ಒಟಿಪಿ ಕಳುಹಿಸಿ|ಪರಿಶೀಲಿಸಿ|ಶೀರ್ಷಿಕೆ|ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ|ನಗರ / ಪಟ್ಟಣ / ಗ್ರಾಮ|ವಾರ್ಡ್ ಸಂಖ್ಯೆ|ಮನೆ, ರಸ್ತೆ, ಗುರುತು|ಪಿನ್ ಕೋಡ್|ನನ್ನ ಸ್ಥಳ ಬಳಸಿ|ಸಲ್ಲಿಸಿ|ಲಾಗ್ ಔಟ್|ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ|ವರ್ಗ ಆಯ್ಕೆಮಾಡಿ|ಸಲ್ಲಿಸಲಾಗಿದೆ!",
  hi: "आपका नाम|मोबाइल नंबर (10 अंक)|ओटीपी डालें|ओटीपी भेजें|जाँचें|शीर्षक|समस्या बताएँ|शहर / कस्बा / गाँव|वार्ड नंबर|मकान, गली, पहचान|पिन कोड|मेरी लोकेशन लें|जमा करें|लॉग आउट|ज़िला चुनें|श्रेणी चुनें|जमा हो गया!",
  ur: "آپ کا نام|موبائل نمبر (10 ہندسے)|او ٹی پی لکھیں|او ٹی پی بھیجیں|تصدیق کریں|عنوان|مسئلہ بیان کریں|شہر / قصبہ / گاؤں|وارڈ نمبر|مکان، گلی، نشانی|پن کوڈ|میرا مقام لیں|جمع کریں|لاگ آؤٹ|ضلع منتخب کریں|زمرہ منتخب کریں|جمع ہو گیا!"
};
function t(key) {
  return TEXT[document.documentElement.lang].split("|")[KEYS.indexOf(key)];
}
