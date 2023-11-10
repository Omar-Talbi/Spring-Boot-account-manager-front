export function authHeader() {
    let user = JSON.parse(localStorage.getItem('token'));
    if (user && user.jwt) {
        return { 'Authorization': 'Bearer ' + user.jwt };
    } else {
        return {};
    }
}
