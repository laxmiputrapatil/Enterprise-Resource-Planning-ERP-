const myHeaders = new Headers();
myHeaders.append("Authorization", "Bearer kasejfksjdhfywterjwefbdskgfhsdfjh");
myHeaders.append("Cookie", "PHPSESSID=7m4ovv6o8vl58tj5h5jqh5dsmo");

const formdata = new FormData();
formdata.append("username", "c40583d");
formdata.append("programType", "verifyAndSendOTP");

const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: formdata,
    redirect: "follow"
};

fetch("http://192.168.29.242/projects/schoolApi/controller/auth/loginCurl", requestOptions)
    .then((response) => response.text())
    .then((result) => console.log(result))
    .catch((error) => console.error(error));