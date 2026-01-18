//密码加密 bcrypt
const bcrypt=require('bcryptjs')
//加密
const hashPwd=async (password)=>{
    const saltRounds=10;
    const mm=await bcrypt.hash(password,saltRounds);
    // console.log(mm,'mm');
    return mm;
}
//验证密码
const comPwd=async (password,hashPwd1)=>{
    // console.log(password,'password');
    // console.log(hashPwd1,'hashPwd');
    const mm=await bcrypt.compare(password,hashPwd1)
    // console.log(mm);
    return mm;
}
module.exports={
    hashPwd,
    comPwd
}