let cID,mUDI,nString,inEmail;
let DTUsers,DTProducts;
let DTClientDoc,inBioID;

$(document).ready(function(e) {
    $(document).on("click", "#tblClients tbody tr", function (event) { OnContentsRowClicked(event, this); });
    $(document).on("dblclick", "#tblClientPages tbody tr", function (event) { OnPagesRowDoubleClicked(event, this); });

    checkSession();    
    setupDT();
    setupCombo();

    $("#btnNewStaff").on("click touchstart", function (event) { event.preventDefault(); saveStaff(); });

    $("#btnUpdateUser").on("click", function (e) { e.preventDefault(); updateAcc(); });
    $("#btnPasswordUpdate").on("click", function (e) { e.preventDefault(); onClickClientPassword(); });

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

    function setupDT(){
        tblClient();
        tblClientPages();
        cbLookup(6,"cbRole",false,"Role");
    }

    function setupCombo(){
        loadStaff();
    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    function tblClient() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Name" },
            { "sTitle": "Tel." },
            { "sTitle": "Email" },
            { "sTitle": "Role" },
            { "sTitle": "Account Status" }
        ];
        DTUsers = $("#tblClients").dataTable({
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


    function OnContentsRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        let rowData = DTUsers.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            let nRID = rowData[0];
            viewAccount(nRID);
        }
    }

    function loadStaff() {
        let data = {
            process: "getAllStaff",
            updateID : 0,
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
        console.log(data);
        if (data && data.length > 0) {
            arrMemeberData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.PeopleRID);
                row.push(item.FirstName+' '+item.LastName);
                row.push(item.Contact);
                row.push(item.Email);
                row.push(item.ROLE);
                row.push(item.AccStatus == 1 ? '<label class="alert-success"> Active</label>' : '<span class="alert-danger">Disabled</span>');         
                if(row.length != 0)
                    arrData.push(row);
            }

            DTUsers.fnClearTable();
            if(arrData.length > 0)
                DTUsers.fnAddData(arrData);
        }
    }

    function viewAccount(accID) {
        $('#newLogin').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
        //console.log(arrMemeberData);
        for (let i = 0; i < arrMemeberData.length; i++) {
            if(arrMemeberData[i].PeopleRID == accID){
                inID = accID;
                $("#requestor").val(arrMemeberData[i].FirstName +' '+arrMemeberData[i].LastName);
                $("#contact").val(arrMemeberData[i].Contact);
                $("#email").val(arrMemeberData[i].Email);
                // $("#cbStatus").val(arrMemeberData[i].status).change();
                $('input[type="checkbox"]').prop('checked',arrMemeberData[i].AccStatus == "1" ? true : false);
                arrMemeberData[i].AccStatus == 0 ? $("#passDiv").hide() : $("#passDiv").show();
                //viewNotes();
            }
        }
    }
  
//==================================================|
//------------  Client management ------------------|
//==================================================|

function onClickClientPassword() {

    if( $("#txtPassword").val() == "" || $("#txtPasswordConfirm").val() ==""){
        showToast('warning','tr',"Please enter password","Password ");
        return;
    }

    if( $("#txtPassword").val() !== $("#txtPasswordConfirm").val()){
        showToast('warning','tr',"Passwords entered do not match","Password ");
        return;
    }
    let data = {
        "process": "updatePassword",
        "AppUserRID": appUserID,
        "ClientRID": inID,
        "strNewPassword": $("#txtPasswordConfirm").val()
    };

    //console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            //console.log(data);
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

var DTClientPages
function tblClientPages() {
    var arrCols = [
        { "sTitle": "BioID","bVisible" : false},
        { "sTitle": "Name" },
        { "sTitle": "Token #" },
        { "sTitle": "Date Created" },
        { "sTitle": "Status" }
    ];
    DTClientPages = $("#tblClientPages").dataTable({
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

function OnPagesRowDoubleClicked(event, objTR) {
    $(event.target).parent().parent().find("td").removeClass('selected');
    $(event.target).parent().find("td").addClass('selected');
    var rowData = DTClientPages.fnGetData(objTR);
    if (rowData && rowData.length > 0) {

        inBioID =  rowData[0];
        $('#mdlClientPage').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });

        $('#mdlClientAssest').modal('toggle');
    }
}

function updateAcc(){

    let data = {
        process: "updateStatus",
        status: $('#chkIsActive').prop("checked") ? 1 : 0,
        refID: inID,
        mod: "users",
        updateID: appUserID
    };
    //console.log(data);
    if(inID == appUserID){
        swal.fire(
            'Access Violation',
            'You cannot update your own account, please get another administrator to update account',
            'info'
        );
        $('#newLogin').modal('toggle');
        return;
    }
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
                loadStaff();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}