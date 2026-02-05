export const SanitizeUser = (user: any) => {
    const { password, ...result } = user;
    return result;
}