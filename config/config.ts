
export default () => ({
    jwtSecret: process.env.JWT_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    databaseUrl: process.env.DATABASE_URL,
    //   port: parseInt(process.env.PORT, 10) || 3000,
    //   database: {
    //     host: process.env.DATABASE_HOST,
    //     port: parseInt(process.env.DATABASE_PORT, 10) || 5432
    //   }
});
