const eventModel = require("../model/eventModel");
const moment = require("moment");
const eventDal = new Object();

eventDal.createEvent = async (payload) => {
  try {
    let event = new eventModel(payload);
    let result = await event.save();
    if (result) {
      return {
        status: true,
        message: "Event Created Successfully",
        data: result,
      };
    }
    return { status: false, message: "Event Not Created", data: result };
  } catch {
    return {
      status: false,
      message: err.message ? err.message : err,
      data: {},
    };
  }
};

eventDal.getEventById = async (id) => {
  try {
    let result = await eventModel.findOne({ _id: id }).exec();
    if (result) {
      return {
        status: true,
        message: "Event fetched successfully",
        data: result,
      };
    }
    return { status: false, message: "No Event Found", data: result };
  } catch (err) {
    return {
      status: false,
      message: err.message ? err.message : err,
      data: {},
    };
  }
};

eventDal.getAllEvent = async (req) => {
  try {
    let query = [{ deleted: false }];
    let sort = req?.sort ? req?.sort : { createdAt: -1 };
    let limit = req?.limit ? req?.limit : 10;
    let offset = req?.offset ? req?.offset : 0;
    let skip = limit * offset;
    
    if (req?.activeStatus) {
      query.push({ activeStatus: req.activeStatus });
    }
    let statusMatch = {};
    if (req?.status) {
      const statusArr = req.status.split(","); // support comma-separated statuses
      statusMatch.status = { $in: statusArr };
    }
    const today = moment().startOf("day").toDate();
    const tomorrow = moment(today).add(1, "day").toDate();
    let totalCountAgg = await eventModel.aggregate()
    .match({ $and: query })
    .addFields({
      eventDateOnly: { $dateTrunc: { date: "$date", unit: "day" } },
      todayOnly: { $literal: today },
      tomorrowOnly: { $literal: tomorrow }
    })
    .addFields({
      status: {
        $switch: {
          branches: [
            {
              case: {
                $and: [
                  { $gte: ["$eventDateOnly", "$todayOnly"] },
                  { $lt: ["$eventDateOnly", "$tomorrowOnly"] }
                ]
              },
              then: "ongoing"
            },
            { case: { $gte: ["$eventDateOnly", "$tomorrowOnly"] }, then: "upcoming" },
            { case: { $lt: ["$eventDateOnly", "$todayOnly"] }, then: "completed" }
          ],
          default: "unknown"
        }
      }
    })
    .match(statusMatch) // apply status filter here
    .count("totalCount")
    .exec();

    let totalCount = totalCountAgg.length > 0 ? totalCountAgg[0].totalCount : 0;

    let result = await eventModel.aggregate()
      .match({ $and: query })
      .addFields({
        eventDateOnly: { $dateTrunc: { date: "$date", unit: "day" } },
        todayOnly: { $literal: today },
        tomorrowOnly: { $literal: tomorrow }
      })
      .addFields({
        status: {
          $switch: {
            branches: [
              {
                case: {
                  $and: [
                    { $gte: ["$eventDateOnly", "$todayOnly"] },
                    { $lt: ["$eventDateOnly", "$tomorrowOnly"] }
                  ]
                },
                then: "ongoing"
              },
              {
                case: { $gte: ["$eventDateOnly", "$tomorrowOnly"] },
                then: "upcoming"
              },
              {
                case: { $lt: ["$eventDateOnly", "$todayOnly"] },
                then: "completed"
              }
            ],
            default: "unknown"
          }
        }
      })
      .addFields({
        sortOrder: {
          $switch: {
            branches: [
              { case: { $eq: ["$status", "ongoing"] }, then: 1 },
              { case: { $eq: ["$status", "upcoming"] }, then: 2 },
              { case: { $eq: ["$status", "completed"] }, then: 3 }
            ],
            default: 4
          }
        }
      })
      .match(statusMatch)
      .sort({ sortOrder: 1, eventDateOnly:1, createdAt: -1 })
      .project({ eventDateOnly: 0, todayOnly: 0, tomorrowOnly: 0, sortOrder: 0 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .exec();
    let response = {
        totalCount: totalCount,
        fetchCount: result.length,
        data: result,
    };
    if (result) {
      return { status: true, message: "Event fetched successfully",data: response,  };
    }
    return { status: false, message: "No Event Found", data: result };
  } catch (err) {
    return {  status: false,  message: err.message ? err.message : err,  data: {}, };
  }
};

eventDal.updateEventById = async (id, payload) => {
  try {
    let result = await eventModel
      .findOneAndUpdate({ _id: id }, payload, { new: true })
      .exec();
    if (result) {
      return {
        status: true,
        message: "Event updated successfully",
        data: result,
      };
    }
    return { status: false, message: "No Event Found", data: result };
  } catch (err) {
    return {
      status: false,
      message: err.message ? err.message : err,
      data: {},
    };
  }
};
eventDal.deleteEventById = async (id) => {
  try {
    let payload = { deleted: true };
    let result = await eventModel
      .findOneAndUpdate({ _id: id }, payload, { new: true })
      .exec();
    if (result) {
      return {
        status: true,
        message: "Event deleted successfully",
        data: result,
      };
    }
    return { status: false, message: "No Event Found", data: result };
  } catch (err) {
    return {
      status: false,
      message: err.message ? err.message : err,
      data: {},
    };
  }
};

module.exports = eventDal;
