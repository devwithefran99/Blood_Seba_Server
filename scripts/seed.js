import { ObjectId } from "mongodb";
import { client, collections } from "../src/config/db.js";
import { env } from "../src/config/env.js";

const DAY = 24 * 60 * 60 * 1000;
const demo = { demo: true };
const now = Date.now();

const daysAgo = (days) => new Date(now - days * DAY);
const dateFromToday = (days) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date(now + days * DAY));

// name, blood group, district, upazila, role, status
const people = [
  ["Imran Hossain", "O+", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Sadia Islam", "O+", "Chattogram", "Fatikchhari", "volunteer", "active"],
  ["Kamrul Hasan", "O+", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Rumana Yasmin", "B+", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Jahid Hasan", "B+", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Farzana Akter", "A+", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Tanvir Ahmed", "A+", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Mehedi Hasan", "AB+", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Nasrin Sultana", "O-", "Chattogram", "Fatikchhari", "donor", "active"],
  ["Saiful Islam", "O+", "Chattogram", "Hathazari", "donor", "active"],
  ["Mahmuda Khatun", "B-", "Chattogram", "Hathazari", "donor", "active"],
  ["Arif Chowdhury", "A-", "Chattogram", "Raozan", "donor", "active"],
  ["Sharmin Akter", "B+", "Chattogram", "Raozan", "volunteer", "active"],
  ["Rakib Uddin", "O+", "Dhaka", "Savar", "donor", "active"],
  ["Tasnim Rahman", "A+", "Dhaka", "Savar", "donor", "active"],
  ["Shakil Khan", "B+", "Sylhet", "Beanibazar", "donor", "blocked"],
];

// recipient, blood group, district, upazila, hospital, day needed, time, status, posted days ago
const requests = [
  ["Abdul Karim", "B+", "Chattogram", "Fatikchhari", "Fatikchhari Upazila Health Complex", 0, "20:30", "pending", 0],
  ["Shirin Sultana", "O-", "Chattogram", "Hathazari", "Hathazari Upazila Health Complex", 1, "09:00", "pending", 0],
  ["Rafiq Uddin", "A+", "Chattogram", "Raozan", "Raozan Upazila Health Complex", 1, "14:30", "pending", 1],
  ["Nusrat Jahan", "AB-", "Dhaka", "Savar", "Savar Upazila Health Complex", 2, "10:00", "pending", 1],
  ["Mizanur Rahman", "O+", "Chattogram", "Mirsarai", "Mirsarai Upazila Health Complex", 3, "16:30", "pending", 1],
  ["Tania Begum", "B-", "Chattogram", "Patiya", "Patiya Upazila Health Complex", 4, "08:45", "pending", 2],
  ["Habibur Rahman", "A-", "Sylhet", "Beanibazar", "Beanibazar Upazila Health Complex", 5, "11:15", "pending", 2],
  ["Salma Khatun", "AB+", "Chattogram", "Fatikchhari", "Fatikchhari Upazila Health Complex", 6, "13:00", "pending", 3],
  ["Delwar Hossain", "O+", "Dhaka", "Savar", "Savar Upazila Health Complex", 7, "09:30", "pending", 4],
  ["Ayesha Siddika", "B+", "Chattogram", "Hathazari", "Hathazari Upazila Health Complex", 9, "15:00", "pending", 5],
  ["Nurul Amin", "A+", "Chattogram", "Fatikchhari", "Fatikchhari Upazila Health Complex", 2, "12:00", "inprogress", 3],
  ["Rehana Parvin", "O+", "Chattogram", "Raozan", "Raozan Upazila Health Complex", 3, "10:30", "inprogress", 5],
  ["Shahidul Alam", "B+", "Chattogram", "Patiya", "Patiya Upazila Health Complex", -4, "09:00", "done", 7],
  ["Monira Begum", "O-", "Chattogram", "Fatikchhari", "Fatikchhari Upazila Health Complex", -6, "11:00", "done", 9],
  ["Anwar Hossain", "A+", "Dhaka", "Savar", "Savar Upazila Health Complex", -9, "14:00", "done", 12],
  ["Kohinoor Akter", "AB+", "Chattogram", "Hathazari", "Hathazari Upazila Health Complex", -15, "10:00", "canceled", 18],
  ["Jamal Uddin", "O+", "Chattogram", "Fatikchhari", "Fatikchhari Upazila Health Complex", -27, "16:00", "done", 31],
  ["Parveen Akter", "B+", "Sylhet", "Beanibazar", "Beanibazar Upazila Health Complex", -43, "12:30", "done", 46],
  ["Selim Reza", "A-", "Chattogram", "Mirsarai", "Mirsarai Upazila Health Complex", -70, "09:45", "done", 74],
  ["Morsheda Khanam", "O+", "Chattogram", "Raozan", "Raozan Upazila Health Complex", -101, "13:15", "done", 105],
];

const funds = [
  ["Imran Hossain", 1000, 1],
  ["Farzana Akter", 500, 3],
  ["Tanvir Ahmed", 2000, 6],
  ["Sadia Islam", 300, 10],
  ["Arif Chowdhury", 5000, 17],
  ["Tasnim Rahman", 1500, 25],
];

const clear = () =>
  Promise.all(
    [collections.users, collections.donations, collections.funds].map((collection) =>
      collection.deleteMany(demo),
    ),
  );

const seed = async () => {
  const users = people.map(([name, bloodGroup, district, upazila, role, status], index) => ({
    _id: new ObjectId(),
    name,
    email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
    emailVerified: false,
    image: null,
    bloodGroup,
    district,
    upazila,
    role,
    status,
    createdAt: daysAgo(index + 1),
    updatedAt: daysAgo(index + 1),
    ...demo,
  }));
  const [donor, requester] = users;

  const donations = requests.map(
    ([recipientName, bloodGroup, district, upazila, hospital, day, time, status, posted]) => ({
      recipientName,
      bloodGroup,
      district,
      upazila,
      hospital,
      address: `${upazila}, ${district}`,
      date: dateFromToday(day),
      time,
      message: "Sample request for the demo. Two bags are needed before surgery.",
      requesterId: requester._id.toString(),
      requesterName: requester.name,
      requesterEmail: requester.email,
      status,
      donor: ["inprogress", "done"].includes(status)
        ? { id: donor._id.toString(), name: donor.name, email: donor.email }
        : null,
      createdAt: daysAgo(posted),
      ...demo,
    }),
  );

  await collections.users.insertMany(users);
  await collections.donations.insertMany(donations);
  await collections.funds.insertMany(
    funds.map(([name, amount, days], index) => ({
      _id: `demo_${index + 1}`,
      userId: users.find((user) => user.name === name)._id.toString(),
      name,
      amount,
      createdAt: daysAgo(days),
      ...demo,
    })),
  );
  console.log(
    `Added ${users.length} donors, ${donations.length} requests and ${funds.length} funds to "${env.dbName}".`,
  );
};

try {
  await clear();
  if (process.argv.includes("--clear")) console.log("Demo data removed.");
  else await seed();
} finally {
  await client.close();
}
