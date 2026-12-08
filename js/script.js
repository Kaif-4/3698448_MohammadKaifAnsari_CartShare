function continueUser(){
    var name=document.getElementById("username").value.trim();
    if(name==""){
        alert("Please enter your name.");
    }else{
        sessionStorage.setItem("username", name);
        alert("Welcome, " + name + "!");

        document.getElementById("welcomeScreen").style.display="none";
        document.getElementById("roomScreen").style.display="block";
    }
}

function createRoom(){
    var code="ROOM" + Math.floor(10000 + Math.random() * 90000);

    while(localStorage.getItem("cartshare_" + code) !== null){
        code="ROOM" + Math.floor(10000 + Math.random() * 90000);
    }
    var room={
        items:[],
        activity:[]
    };

    var username=sessionStorage.getItem("username");
    room.activity.push(username + " created the room.");

    localStorage.setItem("cartshare_" + code, JSON.stringify(room));
    sessionStorage.setItem("roomCode", code);

    document.getElementById("createdCode").innerText =
        "Your Room Code: " + code;

        openDashboard(code);
}

function joinRoom(){
    var code=document.getElementById("roomCode").value.trim().toUpperCase();
    if(code===""){
        alert("Please enter a room code.");
    }else if(localStorage.getItem("cartshare_" + code) === null){
        alert("Room code not found. Please check your code and try again.");
    }else{
        sessionStorage.setItem("roomCode", code);
       
        var username=sessionStorage.getItem("username");
        var room=JSON.parse(localStorage.getItem("cartshare_" + code));

        room.activity.push(username + " joined the room.");
        localStorage.setItem("cartshare_" + code, JSON.stringify(room));

        document.getElementById("roomMessage").innerText = "Joined Room: " + code;
        openDashboard(code);
    }
}


function openDashboard(code){
    var name=sessionStorage.getItem("username");

    document.getElementById("roomScreen").style.display="none";
    document.getElementById("shoppingScreen").style.display="block";

    document.getElementById("userDisplay").innerText= name;
    document.getElementById("roomDisplay").innerText= code;

    showCart();
    showActivity();
}

function addItem(){
    var name=document.getElementById("itemName").value.trim();
    var price=Number(document.getElementById("itemPrice").value);
    var qty=Number(document.getElementById("itemQty").value);

if(name === "" || !Number.isFinite(price) || price <= 0 || qty < 1 || !Number.isInteger(qty)){

        alert("Please enter valid item details.");
        return;
}
var code=sessionStorage.getItem("roomCode");
var username=sessionStorage.getItem("username");

var room=JSON.parse(localStorage.getItem("cartshare_" + code));

if(room === null){
    alert("Room not found.");
    return;
}

var item={
    name:name,
    price:price,
    qty:qty,
    addedBy:username
};

room.items.push(item);
room.activity.push(username + " added " + name + " (Qty: " + qty + ")");

localStorage.setItem("cartshare_" + code, JSON.stringify(room));

showCart();
showActivity();

document.getElementById("itemName").value="";
document.getElementById("itemPrice").value="";
document.getElementById("itemQty").value="1";

alert("Item added successfully.");
}

function showCart(){
    var code=sessionStorage.getItem("roomCode");
var room=JSON.parse(localStorage.getItem("cartshare_" + code));

var list=document.getElementById("cartList");
list.innerHTML= "";

var total=0;

if(room === null){
     document.getElementById("cartTotal").innerText = "0";
    document.getElementById("memberSummary").innerHTML = "";
    updateDelivery(0);
    return;
}

for(var i=0; i<room.items.length; i++){
    var item=room.items[i];

    var li=document.createElement("li");
    li.className="list-group-item";
       li.innerText = item.name + " - ₹" + item.price +
        "x" + item.qty + " = ₹" + (item.price * item.qty) +
       " (Added by " + item.addedBy + ")";

       var button=document.createElement("button");
       button.innerText="Remove";
         button.className="btn btn-danger btn-sm ms-3";
         button.onclick=(function(index){
            return function(){
            removeItem(index);
            };
        })(i);
        li.appendChild(button);

        var minusBtn=document.createElement("button");
        minusBtn.innerText="-";
        minusBtn.className="btn btn-secondary btn-sm ms-2";

        minusBtn.onclick=(function(index){
            return function(){
                changeQty(index, -1);
            };
        })(i);
        li.appendChild(minusBtn);

        var plusBtn=document.createElement("button");
        plusBtn.innerText="+";
        plusBtn.className="btn btn-success btn-sm ms-2";

        plusBtn.onclick=(function(index){
            return function(){
                changeQty(index, 1);
            };
        })(i);

        li.appendChild(plusBtn);




       list.appendChild(li);

    total =total + (item.price * item.qty);
}

document.getElementById("cartTotal").innerText = total;

var memberTotals=Object.create(null);

for(var i=0; i<room.items.length; i++){
    var item=room.items[i];
    var name=item.addedBy;
    if(memberTotals[name] === undefined){
        memberTotals[name] = 0;
    }
    memberTotals[name] += item.price * item.qty;
}

var summary= document.getElementById("memberSummary");
summary.innerHTML= "";

for(var name in memberTotals){
    var li=document.createElement("li");
    li.innerText = name + ": ₹" + memberTotals[name];
    summary.appendChild(li);
}

updateDelivery(total);
}
     
function removeItem(index){
    var code=sessionStorage.getItem("roomCode");
    var room=JSON.parse(localStorage.getItem("cartshare_" + code));

    if(room === null || index < 0 || index >= room.items.length){
        return;
    }

        var removedName=room.items[index].name;
        var username=sessionStorage.getItem("username");
        
        room.items.splice(index, 1);
        room.activity.push(username + " removed " + removedName);

        localStorage.setItem("cartshare_" + code, JSON.stringify(room));

        showCart();
        showActivity();

}

function changeQty(index, amount){
    var code=sessionStorage.getItem("roomCode");
    var room=JSON.parse(localStorage.getItem("cartshare_" + code));

    if(room === null || index < 0 || index >= room.items.length){
        return;
    }

    var newQty=room.items[index].qty + amount;

    if(newQty < 1){
        alert("Quantity cannot be less than 1.");
        return;
    }

    room.items[index].qty = newQty;

    var username=sessionStorage.getItem("username");
    var itemName=room.items[index].name;

    room.activity.push(username + " changed " + itemName + " quantity to " + newQty);
    localStorage.setItem("cartshare_" + code, JSON.stringify(room));

    showCart();
    showActivity();
}

function showActivity(){
    var code=sessionStorage.getItem("roomCode");
    var room=JSON.parse(localStorage.getItem("cartshare_" + code));

    var list=document.getElementById("activityList");
    list.innerHTML= "";

    if(room === null){
        return;
    }

    for(var i=room.activity.length - 1; i>=0; i--){
        var li=document.createElement("li");
        li.className="list-group-item";
        li.innerText = room.activity[i];
        list.appendChild(li);
    }
}

window.addEventListener("storage", function(event){
    var code=sessionStorage.getItem("roomCode");
    if(event.key === "cartshare_" + code){
        showCart();
        showActivity();
    }
});

function printReceipt(){
    var now = new Date();

    document.getElementById("receiptDate").innerText = now.toLocaleString("en-IN");
    window.print();
}

function updateDelivery(total){
    var target=5000;
    var percent=Math.min((total / target) * 100, 100);
    document.getElementById("deliveryBar").style.width = percent + "%";
    document.getElementById("deliveryBar").innerText = "";
    document.getElementById("deliveryPercent").innerText = Math.round(percent) + "%";

    if(total >= target){
        document.getElementById("deliveryText").innerText =" Free delivery target reached!";
    }else{
        document.getElementById("deliveryText").innerText =" Add ₹" + (target - total) + " more to reach free delivery.";
    }
}

function copyRoomCode(){
    var code=sessionStorage.getItem("roomCode");
    navigator.clipboard.writeText(code).then(function(){
        alert("Room code copied!");
    }) .catch(function(){
        alert("Could not copy room code. Please copy manually.");
    });
    }

    function filterProducts(){
        var category=document.getElementById("categoryFilter").value;
        var products=document.querySelectorAll(".product-card");

        for(var i=0; i<products.length; i++){
            if(category === "all" || products[i].getAttribute("data-category") === category){
                products[i].style.display = "block";
            } else{
                products[i].style.display = "none";
            }
        }
    }

    function chooseProduct(name, price){
        document.getElementById("itemName").value = name;
        document.getElementById("itemPrice").value = price;
        document.getElementById("itemQty").value = 1;

        document.getElementById("itemQty").focus();
    }




    

