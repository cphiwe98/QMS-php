let cID,mUDI,nString,inEmail;
let DTBooking,DTProducts;
let DTClientDoc,inBioID;

$(document).ready(function(e) {
    $(document).on("click", "#tblVehicleBookings tbody tr", function (event) { OnContentsRowClicked(event, this); });
    $("#btnSaveBooking").on("click", function (e) { e.preventDefault(); onUpdateBooking(); });
    $("#btnNewBooking").on("click", function (e) { e.preventDefault(); onClickAddBooking(); });

    checkSession();    
    setupDT();
    setupCombo();
$(".isAdmin").addClass("active");

    $.validator.addMethod("verDropdown",
    function (value, element, arg) {
            return arg !== value;

        }, "* Required"
    );
    //Validate employee data
    $("#frmBooking").validate({
        onkeyup: false,
        rules: {
            "txtClient": { required: true },
            "txtDeparture": { required: true },
            "txtReason": { required: true },
            "txtDestination": { required: true },
            "cbVehicle": { verDropdown: '0' },
        },
        messages: {
            "txtClient": { required: " * Required" },
            "txtDestination": { required: " * Required" },
            "txtDeparture": { required: " * Required" },
            "cbVehicle": { verDropdown: "* Required" },

        }
    });
});

//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
let arrBookingData = new Array();


    function setupDT(){
        tblVehicleBooking();
    }

    function setupCombo(){
        loadBookings();
        getCombo("vwvehicle","RID","strFullDesc","cbVehicle",false,"Vehicle");

    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    function tblVehicleBooking() {
        var arrCols = [
            { "sTitle": "Booking ID"},
            { "sTitle": "Requestor" },
            { "sTitle": "Vehicle" },
            { "sTitle": "Tel." },
            { "sTitle": "Email" },
            { "sTitle": "Date Requested" },
            { "sTitle": "Status" }
        ];
        DTBooking = $("#tblVehicleBookings").dataTable({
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


    function OnContentsRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTBooking.fnGetData(objTR);
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            viewBooking(nRID);
        }
    }

    function viewBooking(inID) {
        setID(inID);
        for (let i = 0; i < arrBookingData.length; i++) {
            if(arrBookingData[i].RID == inID){
                $("#cbVehicle").val(arrBookingData[i].VehicleRID).change();
                $("#txtClient").val(arrBookingData[i].Name);
                $("#txtContact").val(arrBookingData[i].Contact);
                $("#txtEmail").val(arrBookingData[i].Email);
                $("#txtDeparture").val(arrBookingData[i].Location);
                $("#txtDestination").val(arrBookingData[i].Destination);
                $("#txtReason").val(arrBookingData[i].Reason);

                //viewDocs();
            }
        }
        //getExpenses();
        $("#mdlBookVehicle").modal('show','static');
        $("#mdlBookVehicle").modal({'data-bs-backdrop': "static"});
    }

    function onClickAddBooking() {
        cID = 0;
        $('#frmBooking').trigger("reset");
        $("#mdlBookVehicle").modal('show',backdrop= 'static');
    }

    function setID(inID) {
        cID = inID;
    }

    function loadBookings() {
        let data = {
            inID: 0,
            process: "getAllVehicleBooking",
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
            success: onSuccessLoadBookings,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessLoadBookings(data) {
        $("#cbCurrentClients").append('');
        console.log(data);
        if (data && data.length > 0) {
            arrBookingData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.Name);
                row.push(item.strFullDesc);
                row.push(item.Contact);
                row.push(item.Email);
                row.push(item.strDateCreated);    
                row.push(item.Status == 1 ? "New Booking" : item.strStatus);    
                if(row.length != 0)
                    arrData.push(row);
            }

            DTBooking.fnClearTable();
            if(arrData.length > 0)
                DTBooking.fnAddData(arrData);
        }
    }


//==================================================|
//------------  Client management ------------------|
//==================================================|




function onUpdateBooking()
{

    let data;
    var bDone = true;
    bDone = $("#frmBooking").valid();
    if (!bDone) {
        //showToast('warning', 'tr', "Please complete all required fields on this page", "In-Complete Form");
        return;
    }
    let o = {
        process: "updateBooking",
        nVehicle:  $("#cbVehicle").val(),
        strClient: $("#txtClient").val(),
        nContact: $("#txtContact").val(),
        strEmail: $("#txtEmail").val(),
        strDeparture: $("#txtDeparture").val(),
        strDepartureGeoX: $("#txtDepartureGeoX").val(),
        strDepartureGeoY: $("#txtDepartureGeoY").val(),
        strDestination: $("#txtDestination").val(),
        strDestinationGeoX: $("#txtDestinationGeoX").val(),
        strDestinationGeoY: $("#txtDestinationGeoY").val(),
        strReason:  $("#txtReason").val(),
        nBookingID: cID,
        nUpdateBy: appUserID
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
                $("#mdlBookVehicle").modal('hide');
                $("#frmBooking")[0].reset();
                loadBookings();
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
    console.log(arrBookingData);
    for (let i = 0; i < arrBookingData.length; i++) {
        if(arrBookingData[i].bizrid == accID){
            inID = accID;
            cID = arrBookingData[i].People_RID
            $("#requestor").val(arrBookingData[i].FirstName +' '+arrBookingData[i].LastName);
            $("#contact").val(arrBookingData[i].Contact);
            $("#email").val(arrBookingData[i].Email);
            $('input[type="checkbox"]').prop('checked',arrBookingData[i].isActiveBiz == "1" ? true : false);
            arrBookingData[i].AccStatus == 0 ? $("#passDiv").hide() : $("#passDiv").show();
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
                loadBookings();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}

document.addEventListener("DOMContentLoaded", function () {
    const canvas = document.getElementById("inspectionCanvas");
    const ctx = canvas.getContext("2d");
    const image = document.getElementById("inspectionImage");
    
    let selectedPoints = [];

    // Adjust canvas size to match the image
    image.onload = function () {
        canvas.width = image.width;
        canvas.height = image.height;
    };

    canvas.addEventListener("click", function (event) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        // Save the selected point
        selectedPoints.push({ x, y });

        // Highlight the selected point
        drawMarker(x, y);
    });

    function drawMarker(x, y) {
        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    function saveSelections() {
        console.log("Selected points:", selectedPoints);
        alert("Selections saved! Check the console for details.");
    }

    document.getElementById("saveButton").addEventListener("click", saveSelections);
});
