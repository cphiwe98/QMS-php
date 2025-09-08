let logout = 0;
let email = "";
$(document).ready(function(e) {

    //Validate employee data
    $("#frmLogin").validate({
        onkeyup: false,
        rules: {
            "txtPassword": { required: true },
            "txtEmail": { required: true }
        },
        messages: {
            "txtPassword": { required: " * Required" },
            "txtEmail": { required: " * Required", email: " * Enter valid email" }

        }
    });
    //Admin Login
    $("#btnClientLogon").on("click", function (e) { e.preventDefault(); onClickLogin(); });

    $("#btnUpdate").on("click", function (e) { e.preventDefault(); updatePassword(); });

    loadClients();
});

function loadClients() {
    let data = {
        process: "getClients",
        inID: 0,
        updateID: appUserID,
    };
    $.ajax({
        type: "POST",
        url: "app_data/service.php",
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success:  function(data) {
            console.log("clients types: ", data)

            var leaveDropdown = $('#cbClientName');
            leaveDropdown.empty();
            leaveDropdown.append('<option value="">Select Leave Type</option>');
            $.each(data, function (index, item) {
                leaveDropdown.append('<option value="' + item.RID + '">' + item.Name + '</option>');
            });
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}
//Save registration form
function onClickLogin()
{
    let data;
    var bDone = true;
    bDone = $("#frmLogin").valid();

    if (!bDone) {
        //showToast('warning', 'tr', "Please complete all required fields on this page", "In-Complete Form");
        return;
    }

    email = $("#txtEmail").val();
    console.log("email: ", email);

    if ($("#txtEmail").val().includes("@narine.co.za")) {
        data = {
            "process": "startLogin",
            "strEmail": $("#txtEmail").val(),
            "strPassword": $("#txtPassword").val()
        };

        console.log(data)
        $.ajax({
            type: "POST",
            beforeSend: function () {
                $("#loadingSection").addClass("loader");
                $("#frmLogin").addClass("hidden");
            },
            url: "App_Data/service.php",
            data: $.param(data),
            dataType: "json",
            success: ResponseLogin,
            error: OnError,
            complete: function () {
                $("#loadingSection").removeClass("loader");
                $("#frmLogin").removeClass("hidden");
            }
        });
    }
    else {
        let selectedId = $("#cbClientName").val();
        console.log("selectedId: ", selectedId)

        let data2 = {
            "process": "startClientLogin",
            "strEmail": $("#txtEmail").val(),
            "clientId": selectedId
        };

        console.log("data2: ", data2)
        $.ajax({
            type: "POST",
            beforeSend: function () {
                $("#loadingSection").addClass("loader");
                $("#frmLogin").addClass("hidden");
            },
            url: "App_Data/service.php",
            data: $.param(data2),
            dataType: "json",
            success: function (data) {
                console.log("clients login: ", data);

                if (!data || data.length === 0) {                    
                    showToast('warning', 'tr', "No user record was found for this email / client ID", "error");
                    return; 
                }
                $.each(data, function (index, item) {
                    let xCookie = getCookie('session');
                    if (xCookie) { eraseCookie('session'); eraseCookie('memberID'); }

                    setCookie('Username', item.Name, 1);
                    setCookie('uRID', item.RID, 1);
                    setCookie('Email', item.Email, 1);
                    setCookie('BizID', selectedId, 1);
                 
                    setCookie('inSession', item.sessionID ?? "12345", 1);
                    setCookie('nAccess', item.isAdmin ?? 0, 1);
                    setCookie('dLastLogin', item.tmpPassword ?? "", 1);

                    console.log("Redirecting to request.html...");
                    window.location.assign("request.html");
                });

            },
            error: OnError,
            complete: function () {
                $("#loadingSection").removeClass("loader");
                $("#frmLogin").removeClass("hidden");
            }
        });
    }     
   

}

function ResponseLogin(data)
{
    let response = data[0];
    console.log("ResponseLogin: ", response);
    if (response.msgCode > 0)
    {
        showToast(response.type,'tr',response.msg,response.title);

    }else {
        if(isBoolen(response.flag)){
            let xCookie = getCookie('session');
            if(xCookie){eraseCookie('session');eraseCookie('memberID');}

            setCookie('Username',response.Name,1);
            setCookie('inSession',response.sessionID,1);
            setCookie('uRID',response.RID,1);
            setCookie('nAccess',response.isAdmin,1);
            setCookie('dLastLogin', response.tmpPassword, 1);
            setCookie('Email', email, 1);
            setCookie('BizID', 0, 1);

            window.location.assign("dashboard.html");

        }else{
            Swal.fire(
                ''+response.title+'',
                ''+response.msg+'',
                ''+response.type+''
            );
        }
    }
}

