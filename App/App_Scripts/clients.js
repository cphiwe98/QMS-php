let cID,mUDI,nString,inEmail;
let DTClients,DTProducts;
let DTClientDoc,inBioID;

$(document).ready(function(e) {
    $(document).on("dblclick", "#tblClients tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });
    $(".parNav").on("click", function (e) { e.preventDefault(); OnClickButtons(this); });
    $("#btnNewClient").on("click", function (e) { e.preventDefault(); OnSaveClient(); });

    checkSession();    
    setupDT();
    setupCombo();
$(".isAdmin").addClass("active");
    $("#btnPasswordUpdate").on("click", function (e) { e.preventDefault(); onClickClientPassword(); });
    $("#btnUpdateUser").on("click", function (e) { e.preventDefault(); updateClientAcc(); });

    $.validator.addMethod("verDropdown",
    function (value, element, arg) {
            return arg !== value;

        }, "* Required"
    );
    //Validate employee data
    $("#frmNewClient").validate({
        onkeyup: false,
        rules: {
            "txtBizName": { required: true },
            "txtAddress": { required: true },
            "txtSuburb": { required: true },
            "txtfirstname": { required: true },
            "txtLastname": { required: true },
            "txtContact": { required: true,number: true },
            "txtEmail": { required: true },
            "cbProvince": { verDropdown: '0' },
            "cbBizType": { verDropdown: '0' }
        },
        messages: {
            "txtBizName": { required: " * Required" },
            "txtfirstname": { required: " * Required" },
            "txtLastname": { required: " * Required" },
            "txtContact": { 
                required: " * Required",
                number: " * Please enter a valid contact nyumber e.g. 0821234567" 
            },
            "txtEmail": { required: " * Required", email: " * Enter valid email" },
            "txtAddress": { required: " * Required" },
            "cbProvince": { verDropdown: "* Required" },

        }
    });

    $("input[type=password]").keyup(function () {
        var bFlag = true;
        var ucase = new RegExp("[A-Z]+");
        var lcase = new RegExp("[a-z]+");
        var num = new RegExp("[0-9]+");
        var spChar = new RegExp("[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]");

        if ($("#txtPassword").val().length >= 8) {
            $("#8char").removeClass("tf-icons fa fa-close");
            $("#8char").addClass("tf-icons fa fa-check");
            $("#8char").css("color", "#00A41E");
            bFlag = true;
        } else {
            $("#8char").removeClass("tf-icons fa fa-check");
            $("#8char").addClass("tf-icons fa fa-close");
            $("#8char").css("color", "#FF0004");
            bFlag = false;
        }

        if (ucase.test($("#txtPassword").val())) {
            $("#ucase").removeClass("tf-icons fa fa-close");
            $("#ucase").addClass("tf-icons fa fa-check");
            $("#ucase").css("color", "#00A41E");
            bFlag = true;
        } else {
            $("#ucase").removeClass("tf-icons fa fa-check");
            $("#ucase").addClass("tf-icons fa fa-close");
            $("#ucase").css("color", "#FF0004");
            bFlag = false;
        }

        if (lcase.test($("#txtPassword").val())) {
            $("#lcase").removeClass("tf-icons fa fa-close");
            $("#lcase").addClass("tf-icons fa fa-check");
            $("#lcase").css("color", "#00A41E");
            bFlag = true;
        } else {
            $("#lcase").removeClass("tf-icons fa fa-check");
            $("#lcase").addClass("tf-icons fa fa-close");
            $("#lcase").css("color", "#FF0004");
            bFlag = false;
        }

        if (num.test($("#txtPassword").val())) {
            $("#num").removeClass("tf-icons fa fa-close");
            $("#num").addClass("tf-icons fa fa-check");
            $("#num").css("color", "#00A41E");
            bFlag = true;
        } else {
            $("#num").removeClass("tf-icons fa fa-check");
            $("#num").addClass("tf-icons fa fa-close");
            $("#num").css("color", "#FF0004");
            bFlag = false;
        }

        if (spChar.test($("#txtPassword").val())) {
            $("#scmatch").removeClass("tf-icons fa fa-close");
            $("#scmatch").addClass("tf-icons fa fa-check");
            $("#scmatch").css("color", "#00A41E");
            bFlag = true;
        } else {
            $("#scmatch").removeClass("tf-icons fa fa-check");
            $("#scmatch").addClass("tf-icons fa fa-close");
            $("#scmatch").css("color", "#FF0004");
            bFlag = false;
        }

        if ($("#txtPassword").val() == $("#txtPasswordConfirm").val()) {
            $("#pwmatch").removeClass("tf-icons fa fa-close");
            $("#pwmatch").addClass("tf-icons fa fa-check");
            $("#pwmatch").css("color", "#00A41E");
            bFlag = false;
        } else {
            $("#pwmatch").removeClass("tf-icons fa fa-check");
            $("#pwmatch").addClass("tf-icons fa fa-close");
            $("#pwmatch").css("color", "#FF0004");
            bFlag = true;
        }

        $("#btnPasswordUpdate").prop("disabled", bFlag);
    });
});

//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
let arrMemeberData = new Array();

function OnClickButtons(ele) {
    let a = ele.firstChild.nextSibling.id;

    switch (a) {
        case "liCompany":
            $("#liContact").removeClass("active");
            $("#liCompany").addClass("active");
            $("#divContact").addClass('hidden');
            $("#divCompany").removeClass('hidden');
            break;
        case "liContact":
            if(!$("#frmNewClient").valid())
                return;
            $("#liCompany").removeClass("active");
            $("#liContact").addClass("active");
            $("#divCompany").addClass('hidden');
            $("#divContact").removeClass('hidden');
            break;
        
        default:
            break;
    }

}

    function setupDT(){
        tblClient();
    }

    function setupCombo(){
        loadClients();
        cbLookup(8,"cbBizType",false," Company types");
        cbLookup(1,"cbProvince",false," Province");
    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    function tblClient() {
        var arrCols = [
            { "sTitle": "RID,",bVisible : false},
            { "sTitle": "Acc#"},
            { "sTitle": "Business" },
            { "sTitle": "Contact" },
            { "sTitle": "Tel." },
            { "sTitle": "Email" },
            { "sTitle": "Date Joined" }
        ];
        DTClients = $("#tblClients").dataTable({
            dom: 'Bfrtip',
            buttons: [
                'csv', 'excel', 'pdf'
            ],
            "autoWidth": false,
            "iDisplayLength": 15,
            "bLengthChange": false,
            "bPaginate": true,
            "bInfo": true,
            "aaData": new Array(),
            "aoColumns": arrCols,
            "aaSorting": [[1, "asc"]]
        });
    }


    function OnContentsRowDoubleClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTClients.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            //
                window.location.assign("profile.html?pageID="+nRID+"");
            
        }
    }

    function loadClients() {
        let data = {
            BizID: 0,
            process: "getAllClient",
            updateID : appUserID
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: setClients,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function setClients(data) {
        $("#cbCurrentClients").append('');
        console.log(parseInt(data[0].isActiveBiz));
        if (data && data.length > 0) {
            arrMemeberData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push("BOR"+item.RID);
                row.push(item.Name);
                row.push(item.strContactName);
                row.push(item.Contact);
                row.push(item.Email);
                row.push(item.DateCreated);    
                if(row.length != 0)
                    arrData.push(row);
            }

            DTClients.fnClearTable();
            if(arrData.length > 0)
                DTClients.fnAddData(arrData);
        }
    }


//==================================================|
//------------  Client management ------------------|
//==================================================|

function onClickClientPassword() {

    if( inID == "0"){
        showToast('warning','tr',"Please select a client","Login Account");
        return;
    }

    if( $("#txtPassword").val() == "" || $("#txtPasswordConfirm").val() ==""){
        showToast('warning','tr',"Please enter new password","Password ");
        return;
    }

    if( $("#txtPassword").val() !== $("#txtPasswordConfirm").val()){
        showToast('warning','tr',"Passwords entered do not match","Password ");
        return;
    }
    
    let data = {
        process: "updatePassword",
        AppUserRID: appUserID,
        ClientRID: cID,
        nType: 0,
        strNewPassword: $("#txtPasswordConfirm").val()
    };

    console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            console.log(data);
                Swal.fire(
                    ''+data[0].title+'',
                    ''+data[0].msg+'',
                    ''+data[0].type+''
                );

                $('#newLogin').modal('toggle');

        },
        error : OnError
    });
}


function OnSaveClient()
{

    let data;
    var bDone = true;
    bDone = $("#frmNewClient").valid();
    if (!bDone) {
        //showToast('warning', 'tr', "Please complete all required fields on this page", "In-Complete Form");
        return;
    }
    let o = {
        "process": "registerClient",
        //Business details
        "txtBizName":  $("#txtBizName").val(),
        "cbBizType": $("#cbBizType").val(),
        "txtAddress": $("#txtAddress").val(),
        "txtSuburb": $("#txtSuburb").val(),
        "cbProvince":  $("#cbProvince option:selected").val(),
        "txtNotes":  $("#txtNotes").val(),

        //Contact
        "txtfirstname": $("#txtfirstname").val(),
        "txtLastname": $("#txtLastname").val(),
        "txtJobTitle": $("#txtJobTitle").val(),
        "txtContact": $("#txtContact").val(),
        "txtEmail": $("#txtEmail").val(),
        "txtContactNotes": $("#txtContactNotes").val(),

        //Last work experience
        "ClientID": 0,
        updateBy: appUserID
    };


    console.log(o);

    $.ajax({
        type: "POST",
        url: "app_data/service.php",
        data: $.param(o),
        dataType: "json",
        success: function (data1) {
            let data = data1[0];
            if(data.flag){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
                $("#mdlClientAdd").modal('hide');
                $("#frmNewClient")[0].reset();
                loadClients();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error: OnError
    });
}
 
let inID = 0;
function viewAccount(accID) {
    $('#newLogin').modal('show',
    'handleUpdate',{
        backdrop: 'static',
        keyboard: false
    });
    console.log(arrMemeberData);
    for (let i = 0; i < arrMemeberData.length; i++) {
        if(arrMemeberData[i].bizrid == accID){
            inID = accID;
            cID = arrMemeberData[i].People_RID
            $("#requestor").val(arrMemeberData[i].FirstName +' '+arrMemeberData[i].LastName);
            $("#contact").val(arrMemeberData[i].Contact);
            $("#email").val(arrMemeberData[i].Email);
            $('input[type="checkbox"]').prop('checked',arrMemeberData[i].isActiveBiz == "1" ? true : false);
            arrMemeberData[i].AccStatus == 0 ? $("#passDiv").hide() : $("#passDiv").show();
            //viewNotes();
        }
    }
}

function updateClientAcc(){

    let data = {
        process: "updateStatus",
        status: $('#chkIsActive').prop("checked") ? 1 : 0,
        refID: inID,
        mod: "clients",
        updateID: appUserID
    };
    console.log(data);
    // if(inID == appUserID){
    //     swal.fire(
    //         'Access Violation',
    //         'You cannot update your own account, please get another administrator to update account',
    //         'info'
    //     );
    //     $('#newLogin').modal('toggle');
    //     return;
    // }
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data1) {
            let data = data1[0];
            if(data.flag){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );

                $('#newLogin').modal('toggle');
                loadClients();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}