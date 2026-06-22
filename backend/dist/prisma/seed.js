"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log("🌱 Seeding database...");
    const coordUser = await prisma.user.create({
        data: {
            name: "Coordenador TCC",
            email: "coordenacao@tcc.edu",
            passwordHash: bcrypt.hashSync("password123", 10),
            role: "COORDINATION",
            isActive: true,
        },
    });
    const advisorUser = await prisma.user.create({
        data: {
            name: "Dr. João Silva",
            email: "joao.silva@tcc.edu",
            passwordHash: bcrypt.hashSync("password123", 10),
            role: "ADVISOR",
            isActive: true,
        },
    });
    const studentUser = await prisma.user.create({
        data: {
            name: "Maria Santos",
            email: "maria.santos@tcc.edu",
            passwordHash: bcrypt.hashSync("password123", 10),
            role: "STUDENT",
            isActive: true,
        },
    });
    const studentUser2 = await prisma.user.create({
        data: {
            name: "Pedro Costa",
            email: "pedro.costa@tcc.edu",
            passwordHash: bcrypt.hashSync("password123", 10),
            role: "STUDENT",
            isActive: true,
        },
    });
    const advisor = await prisma.advisor.create({
        data: {
            userId: advisorUser.id,
            expertiseArea: "Engenharia de Software",
            maxAdvisees: 5,
        },
    });
    const student1 = await prisma.student.create({
        data: {
            userId: studentUser.id,
            advisorId: advisor.id,
            registrationNumber: "20230001",
            tccTitle: "Sistema de Gestão de TCCs",
            status: "ACTIVE",
        },
    });
    const student2 = await prisma.student.create({
        data: {
            userId: studentUser2.id,
            advisorId: advisor.id,
            registrationNumber: "20230002",
            tccTitle: "Análise de Performance em APIs REST",
            status: "ACTIVE",
        },
    });
    const meeting1 = await prisma.meeting.create({
        data: {
            advisorId: advisor.id,
            studentId: student1.id,
            startsAt: new Date("2026-06-25T10:00:00"),
            endsAt: new Date("2026-06-25T11:00:00"),
            location: "Sala 101",
            status: "SCHEDULED",
        },
    });
    const meeting2 = await prisma.meeting.create({
        data: {
            advisorId: advisor.id,
            studentId: student2.id,
            startsAt: new Date("2026-06-27T14:00:00"),
            endsAt: new Date("2026-06-27T15:00:00"),
            location: "Virtual - Teams",
            meetingLink: "https://teams.microsoft.com/...",
            status: "SCHEDULED",
        },
    });
    const task1 = await prisma.task.create({
        data: {
            advisorId: advisor.id,
            studentId: student1.id,
            title: "Finalizar capítulo de fundamentação teórica",
            description: "Revisar e completar o capítulo 2 até sexta-feira.",
            dueDate: new Date("2026-06-27"),
            status: "PENDING",
        },
    });
    const task2 = await prisma.task.create({
        data: {
            advisorId: advisor.id,
            studentId: student2.id,
            title: "Executar testes de carga",
            description: "Rodar suite de testes e gerar relatório de performance.",
            dueDate: new Date("2026-07-01"),
            status: "IN_PROGRESS",
        },
    });
    await prisma.notification.create({
        data: {
            userId: studentUser.id,
            meetingId: meeting1.id,
            title: "Reunião Agendada",
            message: "Você tem uma reunião com seu orientador em 25/06 às 10:00",
            type: "MEETING_CREATED",
        },
    });
    await prisma.notification.create({
        data: {
            userId: studentUser.id,
            taskId: task1.id,
            title: "Nova Tarefa Atribuída",
            message: "Uma nova tarefa foi atribuída a você.",
            type: "TASK_CREATED",
        },
    });
    console.log("✅ Seed completed!");
    console.log("\n📋 Test accounts created:");
    console.log("  Coordenação:");
    console.log("    Email: coordenacao@tcc.edu");
    console.log("    Senha: password123");
    console.log("\n  Orientador (Dr. João Silva):");
    console.log("    Email: joao.silva@tcc.edu");
    console.log("    Senha: password123");
    console.log("\n  Aluno 1 (Maria Santos):");
    console.log("    Email: maria.santos@tcc.edu");
    console.log("    Senha: password123");
    console.log("\n  Aluno 2 (Pedro Costa):");
    console.log("    Email: pedro.costa@tcc.edu");
    console.log("    Senha: password123");
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
