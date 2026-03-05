// ================= BACKEND (server.js) =================
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const nodemailer = require("nodemailer"); // ⭐ Added
const { MongoClient, ObjectId, ServerApiVersion } = require("mongodb");
const admin = require("firebase-admin");
const { readFileSync } = require("fs");
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(
      JSON.parse(readFileSync("./serviceAccountKey.json", "utf8")),
    ),
  });
}

const app = express();
const port = process.env.PORT || 5000;

// ---------------- Middlewares ----------------
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); // Serve image files

// ---------------- MongoDB Setup ----------------
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.tkzgfvq.mongodb.net/?retryWrites=true&w=majority`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Collections
let userCollection,
  assetsCollection,
  assetsRequestCollection,
  purchasesCollection,
  // stocksCollection,
  vendorsCollection,
  categoriesCollection,
  subcategoriesCollection,
  brandsCollection,
  assetReturnsCollection; // 🔹 note the name

async function run() {
  try {
    await client.connect();
    const db = client.db("inventoryDb");

    userCollection = db.collection("users");
    assetsCollection = db.collection("assets");
    assetsRequestCollection = db.collection("assets_request");
    purchasesCollection = db.collection("purchases");
    // stocksCollection = db.collection('stocks');
    vendorsCollection = db.collection("vendors");
    categoriesCollection = db.collection("categories");
    subcategoriesCollection = db.collection("subcategories");
    brandsCollection = db.collection("brands");
    assetReturnsCollection = db.collection("asset_returns"); // 🔹 use the same variable

    console.log("MongoDB connected successfully!");
  } catch (err) {
    console.error(err);
  }
}

run().catch(console.dir());

// ---------------- MULTER Setup ----------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// -------------------- Nodemailer Setup ----------------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// -------------------------------------------------------
// ===================== ROUTES ==========================
// -------------------------------------------------------

// ================= USERS =================

app.get("/users", async (req, res) => {
  const users = await userCollection.find().toArray();
  res.send({
    users,
  });
});

app.post("/users", async (req, res) => {

  try {

    const { email, password, name, role, department, phone } = req.body;

    // ✅ Check MongoDB first
    const existingMongoUser = await userCollection.findOne({ email });

    if (existingMongoUser) {
      return res.status(400).send({
        message: "Email already exists in system"
      });
    }

    // ✅ Then check Firebase user
    try {
      await admin.auth().getUserByEmail(email);
      return res.status(400).send({
        message: "Email already exists in Firebase"
      });
    } catch (err) {
      // User not found in Firebase → good to continue
    }

    // ✅ Create Firebase User
    const firebaseUser = await admin.auth().createUser({
      email,
      password,
      displayName: name
    });

    // ✅ Save MongoDB Profile
    const user = {
      email,
      name,
      role,
      department,
      phone,
      uid: firebaseUser.uid
    };

    await userCollection.insertOne(user);

    res.send({ success: true });

  } catch (error) {
    console.log("Error inserting user:", error);
    res.status(500).send({ message: error.message });
  }

});

app.post("/login-verify", async (req, res) => {
  const { email } = req.body;

  const user = await userCollection.findOne({ email });

  if (!user) {
    return res.status(403).send({
      success: false,
      message: "User not registered in system"
    });
  }

  res.send({
    success: true,
    user
  });
});

app.get("/users/check-email/:email", async (req, res) => {

  const email = req.params.email;

  const user = await userCollection.findOne({ email });

  res.send({
    exists: !!user
  });

});

app.patch("/users/admin/:id", async (req, res) => {

  try {

    const { id } = req.params;

    const result = await userCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          role: "admin"
        }
      }
    );

    res.send(result);

  } catch (error) {
    res.status(500).send({ message: error.message });
  }

});

// this user crate only for admin [ never use others]
app.post("/users", upload.single("photo"), async (req, res) => {
  try {
    const { id, name, email, password, department, position, phone } = req.body;
    const photoPath = req.file ? req.file.filename : null;

    const existingUser = await userCollection.findOne({ email });
    if (existingUser) {
      return res.send({ message: "User already exists", insertedId: null });
    }

    const user = await admin.auth().createUser({
      email,
      password,
      displayName: name || "",
    });

    const newUser = {
      id,
      name,
      email,
      role: "office-user",
      photoPath,
      department,
      position,
      phone,
    };

    const result = await userCollection.insertOne(newUser);
    res.send({ insertedId: result.insertedId });
  } catch (err) {
    console.error("Error inserting user:", err);
    res.status(500).send({ message: err.message });
  }
});

app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await userCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "user not found" });
    }

    res.send({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).send({ error: "Failed to delete user" });
  }
});

app.get("/users/admin/:email", async (req, res) => {
  const email = req.params.email;
  const user = await userCollection.findOne({ email });
  const admin = user?.role === "admin";
  res.send({ admin });
});

app.patch("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // 🚀 Remove _id before updating
    delete updateData._id;

    const result = await userCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "User not found" });
    }

    res.send({ modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).send({ error: "Failed to update user" });
  }
});

// ================= ASSET REQUEST =================
app.post("/assets-request", async (req, res) => {
  const item = req.body;
  const result = await assetsRequestCollection.insertOne({
    ...item,
    productId: new ObjectId(item.productId),
    status: "pending",
  });
  res.send(result);
});

app.get("/assets-request", async (req, res) => {
  try {
    const finalData = await assetsRequestCollection
      .aggregate([
        {
          $lookup: {
            from: "users",
            localField: "userEmail",
            foreignField: "email",
            as: "userInfo",
          },
        },
        {
          $lookup: {
            from: "assets",
            localField: "productId",
            foreignField: "_id",
            as: "assetInfo",
          },
        },
        // NEW LOOKUP → approvedBy user details
        {
          $lookup: {
            from: "users",
            localField: "approvedBy",
            foreignField: "email",
            as: "approvedByInfo",
          },
        },
        {
          $unwind: {
            path: "$userInfo",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $unwind: {
            path: "$assetInfo",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $unwind: {
            path: "$approvedByInfo",
            preserveNullAndEmptyArrays: true,
          },
        },
      ])
      .toArray();

    res.send(finalData);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Failed to load asset requests" });
  }
});

// assets get by user email
app.get("/assets-request/user/:email", async (req, res) => {
  const email = req.params.email;

  const requests = await assetsRequestCollection
    .find({ userEmail: email })
    .toArray();
  res.send(requests);
});

// get details about assets
// get details about assets
app.get("/user/assets/details/:email", async (req, res) => {
  try {
    const email = req.params.email;

    // 1. Get user info
    const user = await userCollection.findOne({ email });

    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }

    // 2. Get asset requests for this user
    const assetRequests = await assetsRequestCollection
      .find({ userEmail: email })
      .toArray();

    // 3. Include approvedBy user info (if needed)
    const populatedRequests = await Promise.all(
      assetRequests.map(async (reqItem) => {
        if (reqItem.approvedBy) {
          const approver = await userCollection.findOne({
            email: reqItem.approvedBy,
          });

          return {
            ...reqItem,
            approverDetails: approver || null,
          };
        }
        return reqItem;
      }),
    );

    return res.send({
      user,
      assetRequests: populatedRequests,
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send({ message: "Internal server error" });
  }
});

app.patch("/assets-request/approve/:id", async (req, res) => {
  const { id } = req.params;
  const { approvedBy } = req.body;

  try {
    // 1. Find the asset request
    const request = await assetsRequestCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!request) {
      return res.status(404).send({ message: "Request not found" });
    }

    // 2. Prevent double approval
    if (request.status === "approved") {
      return res.status(400).send({ message: "Request already approved" });
    }

    // 3. Find the related asset
    const asset = await assetsCollection.findOne({
      _id: new ObjectId(request.productId),
    });
    if (!asset) {
      return res.status(404).send({ message: "Asset not found" });
    }

    const requestedQty = Number(request.quantity);
    const availableQty = Number(asset.quantity);

    // 4. Check stock (PER ASSET)
    if (requestedQty > availableQty) {
      return res.status(400).send({ message: "Not enough stock to approve" });
    }

    // 5. Approve the request
    const updateResult = await assetsRequestCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: "approved",
          approvedBy,
          approvedAt: new Date(),
        },
      },
    );

    // 6. Decrement only available quantity
    await assetsCollection.updateOne(
      { _id: new ObjectId(request.productId) },
      { $inc: { quantity: -requestedQty } }, // this affects Available Quantity only
    );

    // 7. Send email to the user (optional)
    const user = await userCollection.findOne({ email: request.userEmail });
    if (user?.email) {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "Asset Request Approved",
        html: `
          <p>Dear ${user.name},</p>
          <p>Your asset request for <b>${request.category} - ${request.subcategory}</b> has been approved.</p>
          <p>Quantity: ${request.quantity} ${request.unit}</p>
          <p>Approved by: ${approvedBy}</p>
          <p>Thank you!</p>
        `,
      });
    }

    // 8. Send response with modifiedCount
    res.send({
      message: "Request approved successfully",
      modifiedCount: updateResult.modifiedCount,
    });
  } catch (error) {
    console.error("Approve error:", error);
    res.status(500).send({ message: "Approval failed" });
  }
});

app.post("/assets-request/admin/create-and-approve", async (req, res) => {
  const {
    productId, // asset _id
    productName,
    quantity,
    productIds, // Array of manually input IDs
    userEmail,
    approvedBy,
    message,
  } = req.body;

  try {
    if (!Array.isArray(productIds) || productIds.length !== quantity) {
      return res.status(400).send({ message: "Product IDs count mismatch" });
    }

    const uniqueIds = new Set(productIds);
    if (uniqueIds.size !== productIds.length) {
      return res
        .status(400)
        .send({ message: "Duplicate Product ID not allowed" });
    }

    // Create a single approved request record
    await assetsRequestCollection.insertOne({
      productId: productId,
      productName: productName || "Unnamed Asset",
      productIds: productIds,
      quantity: quantity,
      userEmail,
      approvedBy,
      approvedByName: approvedBy,
      message: message || "",
      status: "approved",
      sentDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Update asset collection: decrease quantity and remove assigned IDs
    await assetsCollection.updateOne(
      { _id: new ObjectId(productId) },
      {
        $inc: { quantity: -quantity },
        $pull: { assetIds: { $in: productIds } },
      },
    );

    // Fetch user info
    const user = await userCollection.findOne({ email: userEmail });

    if (user?.email) {
      // Send Email
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: `New Assets Assigned: ${productName}`,
        html: `
          <p>Dear ${user.name},</p>
          <p>You have received the following assets:</p>
          <ul>
            <li><b>Asset:</b> ${productName}</li>
            <li><b>Quantity:</b> ${quantity}</li>
            <li><b>Product IDs:</b> ${productIds.join(", ")}</li>
            <li><b>Message:</b> ${message || "No message"}</li>
            <li><b>Approved By:</b> ${approvedBy}</li>
          </ul>
          <p>Thank you!</p>
        `,
      });
    }

    res.send({ success: true, message: "Assets created and email sent" });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to send assets" });
  }
});

app.patch("/assets-request/status/:id", async (req, res) => {
  const { id } = req.params;
  const {
    status,
    approvedBy,
    approvedByName,
    reason,
    productId, // asset _id (required for approved status)
    productName,
    quantity,
    productIds, // Array of manually input IDs (required for approved status)
    message,
  } = req.body;

  try {
    // 🔍 Find request
    const request = await assetsRequestCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!request) {
      return res.status(404).send({ message: "Request not found" });
    }

    // Validate status
    if (!status || !["approved", "rejected"].includes(status)) {
      return res
        .status(400)
        .send({ message: 'Invalid status. Must be "approved" or "rejected"' });
    }

    // 👤 Find user
    const user = await userCollection.findOne({
      email: request.userEmail,
    });

    // ================= APPROVED STATUS =================
    if (status === "approved") {
      // Validate required fields for approval
      if (!productId || !productIds || !Array.isArray(productIds)) {
        return res.status(400).send({
          message: "productId and productIds array are required for approval",
        });
      }

      const finalQuantity = quantity || request.quantity || productIds.length;

      // Validate productIds count matches quantity
      if (productIds.length !== finalQuantity) {
        return res.status(400).send({
          message: `Product IDs count (${productIds.length}) must match quantity (${finalQuantity})`,
        });
      }

      // Check for duplicate product IDs
      const uniqueIds = new Set(productIds);
      if (uniqueIds.size !== productIds.length) {
        return res.status(400).send({
          message: "Duplicate Product ID not allowed",
        });
      }

      // Update asset collection: decrease quantity and remove assigned IDs
      await assetsCollection.updateOne(
        { _id: new ObjectId(productId) },
        {
          $inc: { quantity: -finalQuantity },
          $pull: { assetIds: { $in: productIds } },
        },
      );

      // Update original request status
      const result = await assetsRequestCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            status: "approved",
            approvedBy: approvedBy || approvedByName,
            approvedByName: approvedByName || approvedBy,
            rejectReason: null,
            rejectedBy: null, // Clear rejectedBy if previously rejected
            rejectedByName: null,
            updatedAt: new Date(),
            productId: productId,
            productName: productName || request.productName,
            quantity: finalQuantity,
            productIds: productIds,
            message: message || request.message,
          },
        },
      );

      // Send approval email
      if (user?.email) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: user.email,
          subject: `New Assets Assigned: ${productName || request.productName}`,
          html: `
          <p>Dear ${user.name || "User"},</p>
          <p>Your asset request has been <b style="color:green;">approved</b>.</p>
          <p>You have received the following assets:</p>
          <ul>
            <li><b>Asset:</b> ${productName || request.productName}</li>
            <li><b>Quantity:</b> ${finalQuantity}</li>
            <li><b>Product IDs:</b> ${productIds.join(", ")}</li>
            <li><b>Message:</b> ${message || request.message || "No message"}</li>
            <li><b>Approved By:</b> ${approvedByName || approvedBy}</li>
          </ul>
          <p>Thank you!</p>
        `,
        });
      }

      return res.send({
        success: true,
        modifiedCount: result.modifiedCount,
        message: "Assets approved and assigned successfully",
      });
    }

    // ================= REJECTED STATUS =================
    if (status === "rejected") {
      // Update request status to rejected
      const result = await assetsRequestCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            status: "rejected",
            rejectReason: reason || "No reason provided",
            rejectedBy: req.body.rejectedBy || approvedBy,
            rejectedByName: req.body.rejectedByName || approvedByName,
            updatedAt: new Date(),
          },
        },
      );

      // Send rejection email
      if (user?.email) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: user.email,
          subject: "Your Asset Request Has Been Rejected",
          html: `
          <p>Dear ${user.name || "User"},</p>
          <p>Your asset request has been <b style="color:red;">rejected</b>.</p>
          <ul>
            <li><b>Asset:</b> ${request.productName}</li>
            <li><b>Quantity:</b> ${request.quantity}</li>
            <li><b>Reason:</b> ${reason || "No reason provided"}</li>
            <li><b>Rejected By:</b> ${req.body.rejectedByName || approvedByName}</li>
          </ul>
          <p>If you have questions, please contact admin.</p>
          <br/>
          <p>Thank you.</p>
        `,
        });
      }

      return res.send({
        success: true,
        modifiedCount: result.modifiedCount,
        message: "Request rejected successfully",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to update status" });
  }
});

app.get("/assets", async (req, res) => {
  try {
    const result = await assetsCollection.find().toArray();
    res.send(result);
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to fetch assets" });
  }
});

// GET /assets-request
app.get("/assets-request", async (req, res) => {
  try {
    const requests = await assetsRequestCollection
      .aggregate([
        // Attach user info
        {
          $lookup: {
            from: "users",
            localField: "userEmail",
            foreignField: "email",
            as: "userInfo",
          },
        },
        { $addFields: { userInfo: { $arrayElemAt: ["$userInfo", 0] } } },

        // Attach approvedByName from users collection (case-insensitive)
        {
          $lookup: {
            from: "users",
            let: { approvedEmail: { $toLower: "$approvedBy" } },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: [{ $toLower: "$email" }, "$$approvedEmail"],
                  },
                },
              },
            ],
            as: "adminInfo",
          },
        },
        {
          $addFields: {
            approvedByName: {
              $cond: [
                { $gt: [{ $size: "$adminInfo" }, 0] },
                { $arrayElemAt: ["$adminInfo.name", 0] },
                { $ifNull: ["$approvedBy", "N/A"] },
              ],
            },
          },
        },

        { $project: { adminInfo: 0 } },
      ])
      .toArray();

    res.send(requests);
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to fetch asset requests" });
  }
});

app.post("/assets", async (req, res) => {
  try {
    const item = req.body;
    const result = await assetsCollection.insertOne(item);
    res.send(result);
  } catch (error) {
    res.status(500).send({ error: "Failed to insert asset" });
  }
});

app.get("/assets/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const asset = await assetsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!asset) {
      return res.status(404).send({ message: "Asset not found" });
    }

    res.send(asset);
  } catch (error) {
    console.error("Error fetching asset:", error);
    res.status(500).send({ error: "Failed to fetch asset" });
  }
});

app.patch("/assets/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const result = await assetsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Asset not found" });
    }

    res.send({ modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating asset:", error);
    res.status(500).send({ error: "Failed to update asset" });
  }
});

app.delete("/assets/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await assetsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Asset not found" });
    }

    res.send({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting asset:", error);
    res.status(500).send({ error: "Failed to delete asset" });
  }
});

app.post("/purchases", async (req, res) => {
  try {
    const item = req.body;

    item.createdAt = new Date();
    item.updatedAt = new Date();
    item.createdBy = item.createdBy || "unknown";
    item.updatedBy = item.updatedBy || item.createdBy;

    if (!Array.isArray(item.items)) {
      return res.status(400).send({ error: "Items array missing" });
    }

    for (const purchaseItem of item.items) {
      if (!purchaseItem.productId || !purchaseItem.qty) continue;

      const assetObjectId = new ObjectId(purchaseItem.productId);
      const asset = await assetsCollection.findOne({ _id: assetObjectId });
      purchaseItem.assetName = asset?.name || "Unknown";

      // Update asset quantity
      await assetsCollection.updateOne(
        { _id: assetObjectId },
        { $inc: { quantity: Number(purchaseItem.qty) } },
      );

      // Validate asset IDs
      if (
        !Array.isArray(purchaseItem.assetIds) ||
        purchaseItem.assetIds.length !== Number(purchaseItem.qty)
      ) {
        return res.status(400).send({
          error: "Asset ID count must match quantity",
        });
      }
    }

    // Vendor info
    if (item.vendorId) {
      const vendor = await vendorsCollection.findOne({
        _id: new ObjectId(item.vendorId),
      });
      if (vendor) {
        item.vendorPhone = vendor.phone || "-";
        item.vendorAddress = vendor.address || "-";
      }
    }

    const result = await purchasesCollection.insertOne(item);

    res.send({
      insertedId: result.insertedId,
      message: "Purchase created successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Insertion failed" });
  }
});

app.get("/purchases", async (req, res) => {
  try {
    const purchases = await purchasesCollection
      .aggregate([
        {
          $lookup: {
            from: "vendors",
            localField: "vendorId",
            foreignField: "_id",
            as: "vendor",
          },
        },
        {
          $unwind: {
            path: "$vendor",
            preserveNullAndEmptyArrays: true,
          },
        },
      ])
      .toArray();

    res.send(purchases);
  } catch (error) {
    console.error("Error fetching purchases:", error);
    res.status(500).send({ error: "Failed to fetch purchases" });
  }
});

app.get("/delete-all-purchases", async (req, res) => {
  await purchasesCollection.deleteMany({});
  await assetsCollection.deleteMany({});
  await assetsRequestCollection.deleteMany({});
  res.send({ message: "All purchases, assets, and asset requests deleted." });
});

app.get("/purchases/asset-ids/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    // approve assets request productId
    const approvedRequests = await assetsRequestCollection
      .find({ status: "approved" })
      .toArray();

    const appIds = approvedRequests.map((e) => e.productIds).flat();

    const purchases = await purchasesCollection
      .find({
        "items.productId": productId,
      })
      .toArray();

    let assetIds = [];

    purchases.forEach((purchase) => {
      purchase.items.forEach((item) => {
        if (item.productId === productId && Array.isArray(item.assetIds)) {
          const filteredAssetIds = item.assetIds.filter(
            (id) => !appIds.includes(id),
          );

          assetIds.push(...filteredAssetIds);
        }
      });
    });

    res.send(assetIds);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to fetch assetIds" });
  }
});

app.get("/purchases/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const purchase = await purchasesCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!purchase) {
      return res.status(404).send({ message: "Purchase not found" });
    }

    res.send(purchase);
  } catch (error) {
    console.error("Error fetching purchase:", error);
    res.status(500).send({ error: "Failed to fetch purchase" });
  }
});

app.patch("/purchases/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Get the old purchase
    const existingPurchase = await purchasesCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existingPurchase) {
      return res.status(404).send({ message: "Purchase not found" });
    }

    // Check if assetIds are being modified
    if (updateData.items && Array.isArray(updateData.items)) {
      for (let i = 0; i < updateData.items.length; i++) {
        const newAssetIds = updateData.items[i].assetIds || [];
        const oldAssetIds =
          (existingPurchase.items[i] && existingPurchase.items[i].assetIds) ||
          [];

        if (JSON.stringify(newAssetIds) !== JSON.stringify(oldAssetIds)) {
          return res.status(403).send({
            error: "Asset IDs cannot be modified after purchase",
          });
        }
      }
    }

    // Adjust asset quantities if items are updated
    if (updateData.items && Array.isArray(updateData.items)) {
      // Revert old quantities first
      if (existingPurchase.items && Array.isArray(existingPurchase.items)) {
        for (const oldItem of existingPurchase.items) {
          if (oldItem.productName && oldItem.qty) {
            await assetsCollection.updateOne(
              { _id: new ObjectId(oldItem.productName) },
              { $inc: { quantity: -Number(oldItem.qty) } },
            );
          }
        }
      }

      // Add new quantities
      for (const newItem of updateData.items) {
        if (newItem.productName && newItem.qty) {
          await assetsCollection.updateOne(
            { _id: new ObjectId(newItem.productName) },
            { $inc: { quantity: Number(newItem.qty) } },
          );
        }
      }
    }

    // Update timestamp
    updateData.updatedAt = new Date();

    // Perform the update
    const result = await purchasesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    res.send({ modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating purchase:", error);
    res.status(500).send({ error: "Failed to update purchase" });
  }
});

app.delete("/purchases/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Get the purchase before deleting to revert quantities
    const purchase = await purchasesCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!purchase) {
      return res.status(404).send({ message: "Purchase not found" });
    }

    // Revert asset quantities
    if (purchase.items && Array.isArray(purchase.items)) {
      for (const purchaseItem of purchase.items) {
        if (purchaseItem.productName && purchaseItem.qty) {
          await assetsCollection.updateOne(
            { _id: new ObjectId(purchaseItem.productName) },
            { $inc: { quantity: -Number(purchaseItem.qty) } },
          );
        }
      }
    }

    const result = await purchasesCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.send({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting purchase:", error);
    res.status(500).send({ error: "Failed to delete purchase" });
  }
});

// ================= USER PROFILE =================
app.get("/userProfile/:email", async (req, res) => {
  const email = req.params.email;

  try {
    const profile = await userCollection.findOne({ email });

    if (!profile) {
      return res.send({ profile: null, assignedAssets: [] });
    }

    const assignedAssets = await assetsCollection
      .find({ assignedToEmail: email })
      .toArray();

    res.send({ profile, assignedAssets });
  } catch (err) {
    res.status(500).send({ error: "Failed to load user profile" });
  }
});

// ================= ROOT ROUTE =================
app.get("/", (req, res) => {
  res.send("Office Inventory API Running!");
});

// ================= VENDOR CRUD =================
// Create Vendor
app.post("/vendors", async (req, res) => {
  try {
    const { name, status, companyName, phone, email, address } = req.body;

    const vendorData = {};
    if (name !== undefined) vendorData.name = name;
    if (status !== undefined) vendorData.status = status;
    if (companyName !== undefined) vendorData.companyName = companyName;
    if (phone !== undefined) vendorData.phone = phone;
    if (email !== undefined) vendorData.email = email;
    if (address !== undefined) vendorData.address = address;

    vendorData.createdAt = new Date();

    const result = await vendorsCollection.insertOne(vendorData);
    res.send({ insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating vendor:", error);
    res.status(500).send({ error: "Failed to create vendor" });
  }
});

// Get All Vendors
app.get("/vendors", async (req, res) => {
  try {
    const vendors = await vendorsCollection.find().toArray();
    res.send(vendors);
  } catch (error) {
    console.error("Error fetching vendors:", error);
    res.status(500).send({ error: "Failed to fetch vendors" });
  }
});

// Get Single Vendor by ID
app.get("/vendors/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const vendor = await vendorsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!vendor) {
      return res.status(404).send({ message: "Vendor not found" });
    }

    res.send(vendor);
  } catch (error) {
    console.error("Error fetching vendor:", error);
    res.status(500).send({ error: "Failed to fetch vendor" });
  }
});

// Update Vendor
app.patch("/vendors/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status, companyName, phone, email, address } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (status !== undefined) updateData.status = status;
    if (companyName !== undefined) updateData.companyName = companyName;
    if (phone !== undefined) updateData.phone = phone;
    if (email !== undefined) updateData.email = email;
    if (address !== undefined) updateData.address = address;

    updateData.updatedAt = new Date();

    const result = await vendorsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Vendor not found" });
    }

    res.send({ modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating vendor:", error);
    res.status(500).send({ error: "Failed to update vendor" });
  }
});

// Delete Vendor
app.delete("/vendors/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await vendorsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Vendor not found" });
    }

    res.send({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting vendor:", error);
    res.status(500).send({ error: "Failed to delete vendor" });
  }
});

// ================= CATEGORY CRUD =================
// Create Category
app.post("/categories", async (req, res) => {
  try {
    const categoryData = req.body;
    categoryData.createdAt = new Date();

    const result = await categoriesCollection.insertOne(categoryData);
    res.send({ insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).send({ error: "Failed to create category" });
  }
});

// Get All Categories
app.get("/categories", async (req, res) => {
  try {
    const categories = await categoriesCollection.find().toArray();
    res.send(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).send({ error: "Failed to fetch categories" });
  }
});

// Get Single Category by ID
app.get("/categories/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoriesCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!category) {
      return res.status(404).send({ message: "Category not found" });
    }

    res.send(category);
  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).send({ error: "Failed to fetch category" });
  }
});

// Update Category
app.patch("/categories/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    updateData.updatedAt = new Date();

    const result = await categoriesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Category not found" });
    }

    res.send({ modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).send({ error: "Failed to update category" });
  }
});

// Delete Category
app.delete("/categories/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await categoriesCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Category not found" });
    }

    res.send({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).send({ error: "Failed to delete category" });
  }
});

// ================= SUBCATEGORY CRUD =================
// Create Subcategory
app.post("/subcategories", async (req, res) => {
  try {
    const subcategoryData = req.body;
    subcategoryData.createdAt = new Date();

    const result = await subcategoriesCollection.insertOne(subcategoryData);
    res.send({ insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating subcategory:", error);
    res.status(500).send({ error: "Failed to create subcategory" });
  }
});

// Get All Subcategories
app.get("/subcategories", async (req, res) => {
  try {
    const subcategories = await subcategoriesCollection.find().toArray();
    res.send(subcategories);
  } catch (error) {
    console.error("Error fetching subcategories:", error);
    res.status(500).send({ error: "Failed to fetch subcategories" });
  }
});

// Get Single Subcategory by ID
app.get("/subcategories/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const subcategory = await subcategoriesCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!subcategory) {
      return res.status(404).send({ message: "Subcategory not found" });
    }

    res.send(subcategory);
  } catch (error) {
    console.error("Error fetching subcategory:", error);
    res.status(500).send({ error: "Failed to fetch subcategory" });
  }
});

// Update Subcategory
app.patch("/subcategories/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    updateData.updatedAt = new Date();

    const result = await subcategoriesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Subcategory not found" });
    }

    res.send({ modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating subcategory:", error);
    res.status(500).send({ error: "Failed to update subcategory" });
  }
});

// Delete Subcategory
app.delete("/subcategories/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await subcategoriesCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Subcategory not found" });
    }

    res.send({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting subcategory:", error);
    res.status(500).send({ error: "Failed to delete subcategory" });
  }
});

// ================= BRAND CRUD =================
// Create Brand
app.post("/brands", async (req, res) => {
  try {
    const brandData = req.body;
    brandData.createdAt = new Date();

    const result = await brandsCollection.insertOne(brandData);
    res.send({ insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating brand:", error);
    res.status(500).send({ error: "Failed to create brand" });
  }
});

// Get All Brands
app.get("/brands", async (req, res) => {
  try {
    const brands = await brandsCollection.find().toArray();
    res.send(brands);
  } catch (error) {
    console.error("Error fetching brands:", error);
    res.status(500).send({ error: "Failed to fetch brands" });
  }
});

// Get Single Brand by ID
app.get("/brands/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const brand = await brandsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!brand) {
      return res.status(404).send({ message: "Brand not found" });
    }

    res.send(brand);
  } catch (error) {
    console.error("Error fetching brand:", error);
    res.status(500).send({ error: "Failed to fetch brand" });
  }
});

// Update Brand
app.patch("/brands/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    updateData.updatedAt = new Date();

    const result = await brandsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Brand not found" });
    }

    res.send({ modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating brand:", error);
    res.status(500).send({ error: "Failed to update brand" });
  }
});

// Delete Brand
app.delete("/brands/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await brandsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Brand not found" });
    }

    res.send({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting brand:", error);
    res.status(500).send({ error: "Failed to delete brand" });
  }
});

// Dashboard
app.get("/dashboard-statics", async (req, res) => {
  try {
    /* ===== 1. TOTAL ASSETS QUANTITY ===== */
    const quantityResult = await assetsCollection
      .aggregate([
        {
          $group: {
            _id: null,
            totalQuantity: { $sum: { $toInt: "$quantity" } },
          },
        },
      ])
      .toArray();

    const totalQuantity = quantityResult[0]?.totalQuantity || 0;

    /* ===== 2. TOTAL APPROVED ASSETS (QUANTITY) ===== */
    const approvedResult = await assetsRequestCollection
      .aggregate([
        { $match: { status: "approved" } },
        {
          $group: {
            _id: null,
            totalApprovedQuantity: { $sum: { $toInt: "$quantity" } },
          },
        },
      ])
      .toArray();

    const approvedCount = approvedResult[0]?.totalApprovedQuantity || 0;

    /* ===== 3. TOTAL PENDING REQUESTS ===== */
    const pendingCount = await assetsRequestCollection.countDocuments({
      status: "pending",
    });

    /* ===== 4. TOTAL PURCHASE PRICE & DUE AMOUNT ===== */
    const purchaseResult = await purchasesCollection
      .aggregate([
        {
          $group: {
            _id: null,
            totalPurchasePrice: { $sum: "$purchasePrice" },
            totalDueAmount: { $sum: "$dueAmount" },
          },
        },
      ])
      .toArray();

    const totalPurchasePrice = purchaseResult[0]?.totalPurchasePrice || 0;
    const totalDueAmount = purchaseResult[0]?.totalDueAmount || 0;

    /* ===== 5. TOTAL RETURNED ASSETS (QUANTITY) ===== */
    const returnedResult = await assetReturnsCollection
      .aggregate([
        {
          $group: {
            _id: null,
            totalReturnedAssets: { $sum: { $toInt: "$quantity" } },
          },
        },
      ])
      .toArray();

    const totalReturnedAssets = returnedResult[0]?.totalReturnedAssets || 0;

    /* ===== FINAL RESPONSE ===== */
    res.send({
      totalQuantity, // Available assets (current stock)
      approvedCount, // Total approved quantity
      pendingCount, // Pending requests count
      totalReturnedAssets, // ✅ Returned assets quantity
      totalPurchasePrice,
      totalDueAmount,
    });
  } catch (error) {
    console.error("Dashboard statics error:", error);
    res.status(500).send({
      error: "Failed to load dashboard statics",
    });
  }
});

// assets collection থেকে assetIds আনার জন্য
app.get("/assets/:productId/asset-ids", async (req, res) => {
  const { productId } = req.params;

  const asset = await assetsCollection.findOne({
    _id: new ObjectId(productId),
  });

  if (!asset) {
    return res.send([]);
  }

  res.send(asset.assetIds || []);
});

// Get all asset requests (with user info join)
app.get("/assets-request", async (req, res) => {
  try {
    const result = await assetsRequestCollection
      .aggregate([
        {
          // 1. Join with users collection based on userEmail
          $lookup: {
            from: "users", // আপনার ইউজার কালেকশনের নাম
            localField: "userEmail", // assets_request এর ইমেইল ফিল্ড
            foreignField: "email", // users এর ইমেইল ফিল্ড
            as: "userInfo", // আউটপুট ফিল্ডের নাম
          },
        },
        {
          // 2. Convert array to object (userInfo)
          $unwind: {
            path: "$userInfo",
            preserveNullAndEmptyArrays: true, // ইউজার না পাওয়া গেলেও ডাটা দেখাবে
          },
        },
        {
          // 3. Join for Approved By info (Optional: যদি অ্যাপ্রুভকারীর নাম লাগে)
          $lookup: {
            from: "users",
            localField: "approvedBy",
            foreignField: "email",
            as: "approvedByInfo",
          },
        },
        {
          $unwind: {
            path: "$approvedByInfo",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          // 4. Sort by date (Newest first)
          $sort: { sentDate: -1, requestDate: -1 },
        },
      ])
      .toArray();

    res.send(result);
  } catch (error) {
    console.error("Error fetching asset requests:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

// Get Only Available Asset IDs (Combine Purchases & Requests)
app.get("/assets/available-ids/:id", async (req, res) => {
  try {
    const id = req.params.id; // এটি হলো Product ID (e.g., 6956...)

    // ১. Purchase Collection থেকে সব কেনা Asset IDs খুঁজে বের করা
    // আমরা খুঁজছি সেই সব পারচেজ যেখানে items এর ভেতর এই productId আছে
    const purchases = await purchaseCollection
      .find({ "items.productId": id })
      .toArray();

    // কেনা সব আইডিগুলো এক জায়গায় করা (Flat List)
    let allAssetIds = [];
    purchases.forEach((purchase) => {
      purchase.items.forEach((item) => {
        // যদি আইটেমটি আমাদের কাঙ্ক্ষিত প্রোডাক্ট হয় এবং তার assetIds থাকে
        if (item.productId === id && item.assetIds) {
          allAssetIds = [...allAssetIds, ...item.assetIds];
        }
      });
    });

    // যদি কোনো আইডি না পাওয়া যায়
    if (allAssetIds.length === 0) {
      return res.send([]);
    }

    // ২. Assets Request Collection থেকে যেগুলো APPROVED হয়ে গেছে সেগুলো বের করা
    const approvedRequests = await assetsRequestCollection
      .find({
        assetId: id, // Parent ID match
        status: "approved", // Only approved
      })
      .toArray();

    // ৩. ব্যবহৃত আইডিগুলোর লিস্ট তৈরি করা
    const usedIds = approvedRequests.flatMap((req) => {
      const ids = [];
      if (req.productId) ids.push(req.productId);
      if (req.productIds && Array.isArray(req.productIds)) {
        ids.push(...req.productIds);
      }
      return ids;
    });

    // ৪. ফিল্টার করা: টোটাল আইডি থেকে ব্যবহৃত আইডি বাদ দেওয়া
    const availableIds = allAssetIds.filter((uid) => !usedIds.includes(uid));

    res.send(availableIds);
  } catch (error) {
    console.error("Error fetching available IDs:", error);
    res.status(500).send({ message: "Server Error" });
  }
});

// POST: submit returned asset
app.post("/assets/return", async (req, res) => {
  try {
    const {
      requestId,
      productName,
      productIds, // <- returned asset IDs
      quantity,
      assignedAdmin,
      returnedBy,
      returnedAt,
    } = req.body;

    const assets = Array.isArray(productIds) ? productIds : [];

    // Validate requestId
    if (!requestId || !ObjectId.isValid(requestId)) {
      return res
        .status(400)
        .send({ success: false, message: "Invalid requestId" });
    }

    // 1️⃣ Insert return into assetReturnsCollection
    const returnDoc = {
      requestId,
      productName,
      productIds: assets,
      quantity,
      assignedAdmin,
      returnedBy,
      returnedAt,
    };
    await assetReturnsCollection.insertOne(returnDoc);

    // 2️⃣ Update original request
    const originalRequest = await assetsRequestCollection.findOne({
      _id: new ObjectId(requestId),
    });

    if (!originalRequest) {
      return res
        .status(404)
        .send({ success: false, message: "Request not found" });
    }

    // Merge returned assets
    const updatedReturnedAssets = Array.from(
      new Set([...(originalRequest.returnedAssets || []), ...assets]),
    );

    // Check if all assets returned
    const allReturned =
      originalRequest.productIds.length === updatedReturnedAssets.length;

    // Update request: status only if all returned
    await assetsRequestCollection.updateOne(
      { _id: new ObjectId(requestId) },
      {
        $set: {
          returnedAssets: updatedReturnedAssets,
          ...(allReturned
            ? { status: "returned", returnedAt, assignedAdmin }
            : {}),
        },
      },
    );

    // 3️⃣ Send email to assigned admin
    const adminUser = await userCollection.findOne({ email: assignedAdmin });
    if (adminUser?.email) {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: adminUser.email,
        subject: `Asset Return Notification – ${productName}`,
        html: `
          <p>Dear ${adminUser.name || "Admin"},</p>
          <p>The following asset(s) have been returned:</p>
          <ul>
            <li>Product: <b>${productName}</b></li>
            <li>Quantity: <b>${quantity}</b></li>
            <li>Returned By: <b>${returnedBy}</b></li>
            <li>Asset IDs: ${assets.length ? assets.join(", ") : "-"}</li>
          </ul>
          <p>Please take necessary actions.</p>
        `,
      });
    }

    res.send({
      success: true,
      message: "Asset returned successfully",
      allReturned,
      returnedAssets: updatedReturnedAssets,
    });
  } catch (error) {
    console.error("ASSET RETURN ERROR:", error);
    res.status(500).send({ success: false, message: "Return failed" });
  }
});

app.get("/assets/return", async (req, res) => {
  try {

    const result = await assetReturnsCollection.find().toArray();

    res.send({
      success: true,
      data: result
    });

  } catch (err) {

    console.error("RETURN FETCH ERROR:", err);

    res.status(500).send({
      success: false,
      message: "Failed to fetch asset"
    });

  }
});



// GET used assets (approved)
app.get("/assets-request/approved-used", async (req, res) => {
  try {
    const usedAssets = await assetsRequestCollection
      .find({ status: { $in: ["approved", "returned"] } })
      .project({
        productName: 1,
        quantity: 1,
        assetIds: 1, // সব asset ids পাঠাও
        returnedAssets: 1, // শুধু returned asset
      })
      .toArray();

    const normalized = usedAssets.map((u) => ({
      ...u,
      assetIds: Array.isArray(u.assetIds) ? u.assetIds : [],
      returnedAssets: Array.isArray(u.returnedAssets) ? u.returnedAssets : [],
    }));

    res.send(normalized);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .send({ success: false, message: "Failed to fetch used assets" });
  }
});

app.get("/assets-request/approved-with-reused", async (req, res) => {
  try {
    const assets = await assetsRequestCollection
      .find({ status: { $in: ["approved", "returned"] } })
      .project({
        productName: 1,
        assetIds: 1, // সব approved asset ids
        returnedAssets: 1, // reused asset ids
      })
      .toArray();

    const normalized = assets.map((a) => ({
      productName: a.productName,
      assetIds: Array.isArray(a.assetIds) ? a.assetIds : [],
      returnedAssets: Array.isArray(a.returnedAssets) ? a.returnedAssets : [],
    }));

    res.send(normalized);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .send({ success: false, message: "Failed to fetch approved assets" });
  }
});

app.listen(port, () => console.log(`Server running on port ${port}`));
