// const Notification = require("../models/Notification");

// const createNotification = async ({
//   title,
//   message,
//   type,
//   relatedId
// }) => {
//   try {
//     await Notification.create({
//       title,
//       message,
//       type,
//       relatedId
//     });
//   } catch (error) {
//     console.error("Notification Error:", error.message);
//   }
// };

// module.exports = createNotification;

const Notification = require("../models/Notification");

const createNotification = async ({
  title,
  message,
  type,
  relatedId
}) => {
  try {
    const notification = await Notification.create({
      title,
      message,
      type,
      relatedId
    });

    console.log("Notification saved:", notification.title);

  } catch (error) {
    console.error("Notification Error:", error);
  }
};

module.exports = createNotification;