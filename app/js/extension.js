console.log("extension.js loaded");

async function createSO() {

    try {

        const payload = {
            customer_id: document.getElementById("customerId").value,
            item_id: document.getElementById("itemId").value,
            quantity: document.getElementById("qty").value
        };

        console.log("Sending Payload:", payload);

        const response = await fetch(
            "http://localhost:4000/createSO",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            }
        );

        const result = await response.json();

        console.log("Response:", result);

        alert("Success");

    } catch (error) {

        console.error(error);

        alert(error.message);
    }
    console.log("Sending Payload:", payload);
}

async function loadSalesOrders() {

    const response =
    await fetch(
        "http://localhost:4000/draftSO"
    );

    const orders =
    await response.json();

  //  console.log("Orders Response:", orders);

    const tbody =
    document.querySelector(
        "#soTable tbody"
    );

    tbody.innerHTML = "";

    orders.forEach(order => {

    console.log(order);

    tbody.innerHTML += `
    <tr>

        <td>${order.salesorder_number}</td>

        <td>${order.customer_name}</td>

        <td>${order.status}</td>

        <td>

            <button
class="approve-btn"
onclick="completeSO('${order.salesorder_id}')">

    Complete

</button>

        </td>

    </tr>
    `;
});
}
async function completeSO(id) {

    try {

        const response = await fetch(
            `http://localhost:4000/approveSO/${id}`,
            {
                method: "POST"
            }
        );

        const result =
        await response.json();

        console.log(result);

        alert(
            result.message
        );

        loadSalesOrders();

    } catch (error) {

        console.error(error);

        alert(error.message);
    }
}

async function loadItems() {

    try {

        const response = await fetch(
            "http://localhost:4000/items"
        );

        const data = await response.json();

        const dropdown =
        document.getElementById("itemId");

        dropdown.innerHTML =
        '<option value="">Select Item</option>';

        data.items.forEach(item => {

            dropdown.innerHTML += `
                <option value="${item.item_id}">
                    ${item.name} (₹${item.rate})
                </option>
            `;
        });

    } catch (error) {

        console.error(error);
    }
}

let customers = [];

// async function loadCustomers() {

//     const response =
//     await fetch(
//         "http://localhost:4000/customers"
//     );

//     const data =
//     await response.json();

//     customers = data.contacts;

//     const datalist =
//     document.getElementById(
//         "customerList"
//     );

//     datalist.innerHTML = "";

//     customers.forEach(customer => {

//         datalist.innerHTML += `
//             <option
//             value="${customer.contact_name} (${customer.mobile || ''})">
//             </option>
//         `;
//     });
// }

async function loadCustomers() {

    const response =
    await fetch(
        "http://localhost:4000/customers"
    );

    const data =
    await response.json();

    console.log("CUSTOMER API RESPONSE");
    console.log(data);

    customers = data.contacts || [];

    console.log("CUSTOMERS ARRAY");
    console.log(customers);

    const datalist =
    document.getElementById(
        "customerList"
    );

    console.log("DATALIST");
    console.log(datalist);

    datalist.innerHTML = "";

    customers.forEach(customer => {

        console.log(customer);

        datalist.innerHTML += `
            <option value="${customer.contact_name}">
            </option>
        `;
    });
}

document
.getElementById("customerSearch")
.addEventListener(
    "change",
    function () {

        const selected = this.value;

        const customer =
        customers.find(
            c =>
            selected.includes(
                c.contact_name
            )
        );

        if(customer){

            document.getElementById(
                "customerId"
            ).value =
            customer.contact_id;

            console.log(
                "Selected Customer ID:",
                customer.contact_id
            );
        }
    }
);


loadCustomers();
loadItems();
   