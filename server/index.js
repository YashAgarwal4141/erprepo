require("dotenv").config();

console.log("ORG_ID =", process.env.ORG_ID);
console.log("CLIENT_ID =", process.env.CLIENT_ID);

const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());


// ===============================
// GET ACCESS TOKEN
// ===============================

async function getAccessToken() {

    const response = await axios.post(
        "https://accounts.zoho.in/oauth/v2/token",
        null,
        {
            params: {
                refresh_token: process.env.REFRESH_TOKEN,
                client_id: process.env.CLIENT_ID,
                client_secret: process.env.CLIENT_SECRET,
                grant_type: "refresh_token"
            }
        }
    );

    return response.data.access_token;
}


// ===============================
// TEST ITEMS API
// ===============================

app.get("/items", async (req, res) => {

    try {

        const token = await getAccessToken();

        const response = await axios.get(
            `https://www.zohoapis.in/erp/v3/items?organization_id=${process.env.ORG_ID}`,
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        res.json(response.data);

    } catch (error) {

        console.log("========== ITEMS ERROR ==========");

        console.log(
            JSON.stringify(
                error.response?.data || error.message,
                null,
                2
            )
        );

        console.log("========== ITEMS ERROR ==========");

        res.status(500).json(
            error.response?.data || error.message
        );
    }
});


// ===============================
// CREATE SALES ORDER
// ===============================

app.post("/createSO", async (req, res) => {

    try {

        const token = await getAccessToken();

        const payload = {

            customer_id: req.body.customer_id,

            date: new Date().toISOString().split("T")[0],

            line_items: [
                {
                    item_id: req.body.item_id,
                    quantity: Number(req.body.quantity)
                }
            ]
        };

        console.log("========== ERP PAYLOAD ==========");
        console.log(JSON.stringify(payload, null, 2));
        console.log("=================================");

        const response = await axios.post(
            `https://www.zohoapis.in/erp/v3/salesorders?organization_id=${process.env.ORG_ID}`,
            payload,
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        console.log("========== ERP RESPONSE ==========");
        console.log(JSON.stringify(response.data, null, 2));
        console.log("==================================");

        res.json(response.data);

    } catch (error) {

        console.log("========== ERP ERROR ==========");

        console.log(
            JSON.stringify(
                error.response?.data || error.message,
                null,
                2
            )
        );

        console.log("========== ERP ERROR ==========");

        res.status(500).json(
            error.response?.data || error.message
        );
    }
});

// ===============================
// DRAFT SALES ORDERS
// ===============================

app.get("/draftSO", async (req, res) => {

    try {

        const token = await getAccessToken();

        const response = await axios.get(
            `https://www.zohoapis.in/erp/v3/salesorders?organization_id=${process.env.ORG_ID}`,
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        const draftOrders =
            response.data.salesorders.filter(
                so => so.status === "draft"
            );

        res.json(draftOrders);

    } catch (error) {

        console.log(error.response?.data);

        res.status(500).json(
            error.response?.data
        );
    }
});

app.get("/draftSO", async (req, res) => {

    try {

        const token = await getAccessToken();

        const response = await axios.get(
            `https://www.zohoapis.in/erp/v3/salesorders?organization_id=${process.env.ORG_ID}`,
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        const draftOrders = response.data.salesorders.filter(
            so => so.status === "draft"
        );

        res.json(draftOrders);

    } catch (error) {

        console.log(error.response?.data);

        res.status(500).json(
            error.response?.data || error.message
        );
    }
});

//Temporary
app.get("/so/:id", async (req, res) => {

    try {

        const token = await getAccessToken();

        const response = await axios.get(
            `https://www.zohoapis.in/erp/v3/salesorders/${req.params.id}?organization_id=${process.env.ORG_ID}`,
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        res.json(response.data);

    } catch (error) {

        console.log(error.response?.data);

        res.status(500).json(
            error.response?.data
        );
    }
});

app.post("/approveSO/:id", async (req, res) => {

    try {

        const token = await getAccessToken();

        const response = await axios.post(
            `https://www.zohoapis.in/erp/v3/salesorders/${req.params.id}/status/open?organization_id=${process.env.ORG_ID}`,
            {},
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        res.json(response.data);

    } catch (error) {

        console.log(
            error.response?.data || error.message
        );

        res.status(500).json(
            error.response?.data || error.message
        );
    }
});

//get all the users(login page)
app.get("/users", async (req, res) => {

    try {

        const token = await getAccessToken();

        const response = await axios.get(
            `https://www.zohoapis.in/erp/v3/users?organization_id=${process.env.ORG_ID}`,
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        res.json(response.data);

    } catch (error) {

        console.log(error.response?.data);

        res.status(500).json(
            error.response?.data || error.message
        );
    }
});
//fetch the password for login in
app.post("/login", async (req, res) => {

    try {

        const token = await getAccessToken();

        const userId = req.body.userId;
        const password = req.body.password;

        const response = await axios.get(
            `https://www.zohoapis.in/erp/v3/users/${userId}?organization_id=${process.env.ORG_ID}`,
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        const user = response.data.user;

        const erpPassword =
            user.custom_field_hash?.cf_password;

        if(password === erpPassword){

            res.json({
                success: true,
                message: "Login Successful",
                user: user
            });

        } else {

            res.status(401).json({
                success: false,
                message: "Invalid Password"
            });
        }

    } catch(error){

        console.log(error.response?.data || error);

        res.status(500).json({
            success:false,
            message:"Login Failed"
        });
    }
});
// ===============================
// TEST ROUTE
// ===============================

app.get("/test", (req, res) => {
    res.send("Server Working");
});

//Create customer

app.post("/createCustomer", async (req, res) => {


try {

    const token =
    await getAccessToken();

    const response =
    await axios.post(
        `https://www.zohoapis.in/erp/v3/contacts?organization_id=${process.env.ORG_ID}`,
        req.body,
        {
            headers:{
                Authorization:
                `Zoho-oauthtoken ${token}`,
                "Content-Type":
                "application/json"
            }
        }
    );

    res.json(response.data);

} catch(error){

    console.log(
        error.response?.data
    );

    res.status(500).json(
        error.response?.data
    );
}


});
// ===============================
// GET CUSTOMERS
// ===============================

app.get("/customers", async (req, res) => {

    try {

        const token =
        await getAccessToken();

        const response =
        await axios.get(
            `https://www.zohoapis.in/erp/v3/contacts?organization_id=${process.env.ORG_ID}`,
            {
                headers: {
                    Authorization:
                    `Zoho-oauthtoken ${token}`
                }
            }
        );

        res.json(response.data);

    } catch(error) {

        console.log(
            error.response?.data ||
            error.message
        );

        res.status(500).json(
            error.response?.data ||
            error.message
        );
    }
});

// ===============================
// START SERVER
// ===============================


const PORT =
    process.env.X_ZOHO_CATALYST_LISTEN_PORT ||
    process.env.PORT ||
    9000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
// app.listen(9000, () => {
//     console.log("Server running on port 9000");
// });

