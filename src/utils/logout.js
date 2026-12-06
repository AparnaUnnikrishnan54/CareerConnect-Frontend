
export const logoutUser = (navigate) => {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')

    navigate('/login', { replace: true })
}