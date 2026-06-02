otpRoute = new Object()

otpRoute.passwordGenerator = async (name , mobileNo)=>{

     let firstName = name ? name.trim().split(" ")[0] : "User";
     let formattedName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
     let lastThreeDigits = mobileNo 
          ? String(mobileNo).slice(-3)  
          : '000';
     let password = `${formattedName}${lastThreeDigits}@alo`;
     return password;


}


module .exports = otpRoute