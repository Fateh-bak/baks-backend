const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class UserServices {
    createuser = async (user) => prisma.User.create({ data: user });
    getallusers = async () => prisma.User.findMany();
getallAdmins = async () => prisma.User.findMany({
    where: {
        role: {
            in: ["ADMIN", "MODERATOR", "WORKER"]
        }
    }
});
    // Updated method to allow fetching by ID or email
    getuserbyidoremail = async (identifier) => prisma.User.findFirst({ 
        where: {
            
            OR : [
                {id: identifier}, // Check if the identifier matches the ID
                {email: identifier} // Check if the identifier matches the email
            ]
        }, include :{
            abonnement : {
                where : {
                    expirationDate: {
                        gte: new Date(), // Filter sessions created within the last year
                    },
                },
                orderBy: { expirationDate: "desc" },
                take : 1
            }
        }

    })
        getuserbyidoremaillogin = async (identifier) => prisma.User.findFirst({ 
        where: {
            isactive:true,
            OR : [
                {id: identifier}, // Check if the identifier matches the ID
                {email: identifier} // Check if the identifier matches the email
            ]
        }, include :{
            abonnement : {
                where : {
                    expirationDate: {
                        gte: new Date(), // Filter sessions created within the last year
                    },
                },
                orderBy: { expirationDate: "desc" },
                take : 1
            }
        }

    })
    updateuser = async (id, data) => prisma.User.update({ where: { id: id }, data: data })
    deleteuser = async (id) => prisma.User.delete({ where: { id: id } })

    getworkers = async ()=>prisma.user.findMany({
        where:{
            role:"WORKER"
        }
    })

    deactivateuser = async (id) =>prisma.user.update({
        where:{id},
        data:{
            isactive:false
        }
    })

    activateuser = async (id) =>prisma.user.update({
        where:{id},
        data:{
            isactive:true
        }
    })

}

module.exports = new UserServices();
