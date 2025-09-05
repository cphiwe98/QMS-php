let cID,mUDI,nString,inEmail;
let DTParcels,DTProducts;
let DTClientDoc,inBioID;

$(document).ready(function(e) {
    $(document).on("dblclick", "#tblParcels tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });
    $(document).on("dblclick", "#tblClientPages tbody tr", function (event) { OnPagesRowDoubleClicked(event, this); });

    checkSession();    
    setupDT();
    setupCombo();

    $("#btnNewStaff").on("click touchstart", function (event) { event.preventDefault(); saveStaff(); });

$(".isAdmin").addClass("active");
    $("#btnClientPassword").on("click", function (e) { e.preventDefault(); onClickClientPassword(); });
    $("#btnUpdatePageURL").on("click", function (e) { e.preventDefault(); onClickUpdatePageURL(); });
});

//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
let arrMemeberData = new Array();

    function setupDT(){
        tblParcel();
    }

    function setupCombo(){
        loadParcel();
    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    function tblParcel() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Requested By" },
            { "sTitle": "Contact Name" },
            { "sTitle": "Number" },
            { "sTitle": "#Wabill" },
            { "sTitle": "Date Logged" },
            { "sTitle": "Status" }
        ];
        DTParcels = $("#tblParcels").dataTable({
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
        var rowData = DTParcels.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            window.location.assign("parcel_view.html?id="+nRID+"");
            //onClickViewClient(nRID);
        }
    }

    function loadParcel() {
        let data = {
            process: "getParcel",
            parcelID: 0,
            nDriverID: 0,
            updateID: appUserID,
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onSuccessLoadParcel,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessLoadParcel(data) {
        console.log(data);
        if (data && data.length > 0) {
            arrMemeberData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push('['+item.Parcels+'] ' + item.BusinessLogged);
                row.push(item.cContactName);
                row.push(item.cContactNumber);
                row.push(item.Waybill);
                row.push(item.DateCaptured);           
                row.push(item.strStatus);           
                if(row.length != 0)
                    arrData.push(row);
            }

            DTParcels.fnClearTable();
            if(arrData.length > 0)
                DTParcels.fnAddData(arrData);
        }
    }

    function onClickViewClient(inClientID) {

        let data = {
            "process": "getMyPages",
            "inID": inClientID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessLoadClientPages,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }
    

