import { PrismaClient } from "@prisma/client";

// Initialize the Prisma client
const prisma = new PrismaClient();

// Sample Data Structure
const subjectNames = [
  "Mathematics",
  "English Language",
  "Basic Science",
  "Social Studies",
  "Yoruba",
  "Physical Health Education",
];

const studentData = [
  { firstName: "Ada", lastName: "Eze", admNo: "05/1001", dob: new Date("2010-05-15"), gender: "Female", height: 145.2, weight: 38.5, club: "Chess" },
  { firstName: "Musa", lastName: "Audu", admNo: "05/1002", dob: new Date("2011-01-20"), gender: "Male", height: 151.0, weight: 42.1, club: "Football" },
  { firstName: "Bolu", lastName: "Adebayo", admNo: "05/1003", dob: new Date("2010-11-01"), gender: "Male", height: 148.7, weight: 39.9, club: "Literary" },
  { firstName: "Chika", lastName: "Okafor", admNo: "05/1004", dob: new Date("2011-03-25"), gender: "Female", height: 146.5, weight: 37.0, club: "Art" },
  { firstName: "Tunde", lastName: "Akinola", admNo: "05/1005", dob: new Date("2010-09-08"), gender: "Male", height: 153.3, weight: 45.4, club: "Debate" },
];

async function main() {
  console.log(`\n--- Starting database seed... ---`);

  // --- 1. Create Academic Session and Term ---
  const currentSession = await prisma.academicSession.create({
    data: {
      name: "2025/2026",
      isCurrent: true,
      terms: {
        create: { name: "First Term" },
      },
    },
    include: { terms: true },
  });
  
  const currentTerm = currentSession.terms[0]!;
  console.log(`Created Session: ${currentSession.name} & Term: ${currentTerm.name}`);

  // --- 2. Create Subjects ---
  await prisma.subject.createMany({
    data: subjectNames.map((name) => ({ name })),
    skipDuplicates: true,
  });
  const subjects = await prisma.subject.findMany();
  console.log(`Created ${subjects.length} subjects.`);

  // --- 3. Create Affective/Psychomotor Traits ---
  const traits = [
    { name: "Attentiveness", category: "AFFECTIVE" },
    { name: "Honesty", category: "AFFECTIVE" },
    { name: "Handling Tools", category: "PSYCHOMOTOR" },
    { name: "Neatness", category: "PSYCHOMOTOR" },
  ];
  await prisma.trait.createMany({
    data: traits,
    skipDuplicates: true,
  });
  const createdTraits = await prisma.trait.findMany();

  // --- 4. Create Students and Results ---
  for (const student of studentData) {
    const newStudent = await prisma.student.upsert({
      where: { admissionNo: student.admNo },
      update: {
        firstName: student.firstName,
        lastName: student.lastName,
        dateOfBirth: student.dob,
        gender: student.gender,
        height: student.height,
        weight: student.weight,
        club: student.club,
      },
      create: {
        admissionNo: student.admNo,
        firstName: student.firstName,
        lastName: student.lastName,
        dateOfBirth: student.dob,
        gender: student.gender,
        height: student.height,
        weight: student.weight,
        club: student.club,
      },
    });

    // Create Results for each subject (random scores)
    const resultsData = subjects.map((subject) => ({
      studentId: newStudent.id,
      subjectId: subject.id,
      termId: currentTerm.id,
      caScore: Math.floor(Math.random() * (40 - 15 + 1)) + 15,
      examScore: Math.floor(Math.random() * (60 - 30 + 1)) + 30,
    }));
    await prisma.result.createMany({ data: resultsData, skipDuplicates: true });

    // Create Behavior Ratings (random 1-5)
    const ratingsData = createdTraits.map((trait) => ({
      studentId: newStudent.id,
      traitId: trait.id,
      termId: currentTerm.id,
      score: Math.floor(Math.random() * 5) + 1,
    }));
    await prisma.behaviorRating.createMany({ data: ratingsData, skipDuplicates: true });

    // Create ReportCard Metadata (Attendance & Remarks)
    await prisma.reportCard.createMany({
      data: [{
        studentId: newStudent.id,
        termId: currentTerm.id,
        daysOpened: 90,
        daysPresent: Math.floor(Math.random() * (90 - 80 + 1)) + 80,
        teacherRemark: "A diligent student with great potential. Keep up the good work!",
        principalRemark: "Progress is satisfactory. Look forward to a great next term.",
        nextTermBegins: new Date("2026-01-08"),
      }],
      skipDuplicates: true,
    });

    console.log(`   - Seeded scores and data for ${newStudent.lastName}`);
  }

  console.log(`\n--- Database seeding complete. ${studentData.length} students created. ---`);
}

// Execute the main function
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
