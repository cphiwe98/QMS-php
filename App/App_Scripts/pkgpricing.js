let cID,mUDI,nString,inEmail;
let DTLocation,DTDepot;
let DTCharge,inBioID;

$(document).ready(function(e) {
    $(document).on("dblclick", "#tblPriceMapping tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });
    $(document).on("dblclick", "#tblPriceMappingPages tbody tr", function (event) { OnPagesRowDoubleClicked(event, this); });

    checkSession();    
    setupPage();
    
    $("#btnAddLocation").on("click touchstart", function (event) { event.preventDefault(); onAddNewItems("mdlAddLocation","frmLocation"); });
    $("#btnAddDepot").on("click touchstart", function (event) { event.preventDefault(); onAddNewItems("mdlAddDepot","frmDepot"); });
    $("#btnAddCharge").on("click touchstart", function (event) { event.preventDefault(); onAddNewItems("mdlAddPricing","frmPricing"); });

    $("#btnDepotSave").on("click touchstart", function (event) { event.preventDefault(); updateDepot(); });
    $("#btnChargeSave").on("click touchstart", function (event) { event.preventDefault(); updateSurcharge(); });
    $("#btnLocationSave").on("click touchstart", function (event) { event.preventDefault(); updateLocation(); });

    $(".isAdmin").addClass("active");
    $("#btnClientPassword").on("click", function (e) { e.preventDefault(); onClickClientPassword(); });
    $("#btnUpdatePageURL").on("click", function (e) { e.preventDefault(); onClickUpdatePageURL(); });

    $("#cbLocProvince").on("change", function (e) { 
        e.preventDefault(); 
        getLocationData(this.value);
    });

    $.validator.addMethod("verDropdown",
    function (value, element, arg) {
            return arg !== value;

        }, "* Required"
    );

    $("#frmDepot").validate({
        onkeyup: false,
        rules: {
            "txtDepotName": { required: true },
            "txtAddress": { required: true },
            "cbProvince": { verDropdown: '0' },
            "cbMunicipality": { verDropdown: '0' },
            "txtCatA": { required: true },
            "txtCatB": { required: true },
            "txtCatC": { required: true },
            "txtCatD": { required: true },
        },
        messages: {
            "txtDepotName": { required: " * Required" },
            "txtAddress": { required: " * Required" },
            "cbProvince": { verDropdown: "* Required" },
            "cbMunicipality": { verDropdown: "* Required" },
            "txtCatA": { required: " * (R) Amount Required" },
            "txtCatB": { required: " * (R) Amount Required" },
            "txtCatC": { required: " * (R) Amount Required" },
            "txtCatD": { required: " * (R) Amount Required" },
        }
    });


});
function onAddNewItems(inMdl,strFrm) {
    $('#'+inMdl+'').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
        $("#"+strFrm+"").trigger("reset");
        cID = 0;
}
//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
let arrMemeberData = new Array();

    function setupPage() {
        tblPriceMapping();
        tblDepot();
        tblCharge();
        cbLookup(6,"cbRole",false,"Role");
        cbLookup(1,"Province",true," Province");
        cbLookup(21,"Municipality",true," Municipality");
        getCombo("depot"
            ,"RID"
            ,"Name"
            ,"cbLocDepot"
            ,false
            ," Depot");

            loadLocation();
            loadDepot();
    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    function tblPriceMapping() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Province" },
            { "sTitle": "City" },
            { "sTitle": "10(kg) (R) Rate" },
            { "sTitle": "Risk" },
            { "sTitle": "Action" }
        ];
        DTLocation = $("#tblPriceMapping").dataTable({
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
    
    function tblDepot() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Name" },
            { "sTitle": "Province" },
           // { "sTitle": "Municipality" },
            { "sTitle": "Action" }
        ];
        DTDepot = $("#tblDepot").dataTable({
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
    
    // ============= Depot ============
    function loadDepot() {
        let data = {
            process: "getDepot",
            updateID: appUserID,
            inID:0
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onloadDepot,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    var arrDepot = new Array();
    function onloadDepot(data) {
        console.log(data);
        if (data && data.length > 0) {
            arrDepot = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.Name);
                row.push(item.strPrivince);    
                row.push('<button type="button" class="btn btn-success btn-xs" style="margin-left:3px" onclick="viewDepot('+item.RID+')"><i class="fa fa-eye"></i> View  </button>');           
                if(row.length != 0)
                    arrData.push(row);
            }

            DTDepot.fnClearTable();
            if(arrData.length > 0)
            DTDepot.fnAddData(arrData);
        }
        loadSurcharge();
    }

    function updateDepot() {
        var bDone = true;
        bDone = $("#frmDepot").valid();

        if (!bDone) {
            return;
        }
        let Data = {
            process: "updateDepot",
            // Business details
            nRID: cID,
            txtDepotName: $("#txtDepotName").val(),
            nProvince: $("#cbDepotProvince").val(),
            strAddress: $("#txtDepotAddress").val(),
            strNotes: $("#txtDepotNotes").val(),
            nUpdateID: appUserID,
        };
        
        console.log(Data);
        
        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(Data),
            dataType: "json",
            success: function (data) {
                //console.log(data);
                const { flag, title, msg, type } = data[0];
                if (flag) {
                Swal.fire(title, msg, type);
                $('#mdlAddDepot').modal('toggle'); 
                $('#frmNewBiz').trigger("reset");
                loadDepot();
                } else {
                showToast(type, "tc", msg, title);
                $('#mdlAddBiz').modal('toggle'); 
                }
            },
            error: OnError,
         });
    }

    function viewDepot(accID) {
        $('#mdlAddDepot').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
        $("#frmDepot")[0].reset();
        for (let i = 0; i < arrDepot.length; i++) {
            if(arrDepot[i].RID == accID){
                cID = accID;
                $("#txtDepotName").val(arrDepot[i].Name);
                $("#cbDepotProvince").val(arrDepot[i].ProvinceID).change();
                $("#txtDepotAddress").val(arrDepot[i].Address);
                $("#txtDepotNotes").val(arrDepot[i].Notes);
                
            }
        }
    }
    //===== End Depot ===============

//==================================================|
//------------  Location management ------------------|
//==================================================|


    function updateLocation() {
        var bDone = true;
        bDone = $("#frmDepot").valid();

        let Data = {
            process: "updateLocation",
            nRID: cID,
            nLocProvince: $("#cbLocProvince").val(),
            nLocCity: $("#cbLocCity").val(),
            nLocDepot: $("#cbLocDepot").val(),
            ntxtRate: $("#txtRate").val(),
            ntxtRateAfter: $("#txtRateAfter").val(),
            nLocRisk: $("#cbLocRisk").val(),
            strNotes: $("#txtDepotNotes").val(),
            nUpdateID: appUserID,
        };
        
        console.log(Data);
        
        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(Data),
            dataType: "json",
            success: function (data) {
                //console.log(data);
                const { flag, title, msg, type } = data[0];
                if (flag) {
                Swal.fire(title, msg, type);
                $('#mdlAddLocation').modal('toggle'); 
                $('#frmLocation').trigger("reset");
                loadLocation();
                } else {
                showToast(type, "tc", msg, title);
                }
            },
            error: OnError,
        });
    }

    function loadLocation() {
        let data = {
            process: "getLocation",
            updateID: appUserID,
            inID:0
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onloadLocation,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    var arrLocation = new Array();
    function onloadLocation(data) {
        console.log(data);
        if (data && data.length > 0) {
            arrLocation = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.strProvince);    
                row.push(item.City);       
                row.push('R '+item.InitialPrice +' | '+'R '+item.PerKgPrice+ ' Per Kg After');
                row.push(item.strRisk);       
                row.push('<button type="button" class="btn btn-success btn-xs" style="margin-left:3px" onclick="viewLocation('+item.RID+')"><i class="fa fa-eye"></i> View  </button>');           
                if(row.length != 0)
                    arrData.push(row);
            }

            DTLocation.fnClearTable();
            if(arrData.length > 0)
                DTLocation.fnAddData(arrData);
        }
    }

    function getLocationData(inID) {
        getComboID("lkp_cities"
                        ,"RID"
                        ,"City"
                        ,"cbLocCity"
                        ,"ProvinceID",inID
                        ,false
                        ," City");
            
            getComboID("vwpricecat"
                        ,"RID"
                        ,"strPrice"
                        ,"cbLocPriceCat"
                        ,"ProvinceID",inID
                        ,false
                        ," Category");
        cbLookup(22,"cbLocRisk",false," Risk");
    }

    function viewLocation(locID) {
        $('#mdlAddLocation').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
        console.log(arrLocation);
        for (let i = 0; i < arrLocation.length; i++) {
            if(arrLocation[i].RID == locID){
                inID = locID;
                $("#cbLocProvince").val(arrLocation[i].ProvinceID).change();
                $("#cbLocCity").val(arrLocation[i].CityID).change();
                $("#cbLocDepot").val(arrLocation[i].DepotID).change();
                $("#cbLocPriceCat").val(arrLocation[i].PriceCat).change();
                $("#cbLocRisk").val(arrLocation[i].RiskID).change();
                $("#txtDepotNotes").val(arrLocation[i].Notes);
                //viewNotes();
            }
        }
    }

    //==================================================|
    //------------  Surcharge management ------------------|
    //==================================================|

    function tblCharge() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Name" },
            { "sTitle": "Price" },
            { "sTitle": "Type" },
            { "sTitle": "Status" }
        ];
        DTCharge = $("#tblCharge").dataTable({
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

    function updateSurcharge() {
        // var bDone = true;
        // bDone = $("#frmDepot").valid();

        let Data = {
            process: "updatePrice",
            nRID: cID,
            txtChargeName: $("#txtChargeName").val(),
            txtChargeAmount: $("#txtChargeAmount").val(),
            cbPriceType: $("#cbPriceType").val(),
            txtChargeNotes: $("#txtChargeNotes").val(),
            nUpdateID: appUserID,
        };
        
        console.log(Data);
        
        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(Data),
            dataType: "json",
            success: function (data) {
                //console.log(data);
                const { flag, title, msg, type } = data[0];
                if (flag) {
                Swal.fire(title, msg, type);
                $('#mdlAddPricing').modal('toggle'); 
                $('#frmPricing').trigger("reset");
                loadSurcharge();
                } else {
                showToast(type, "tc", msg, title);
                }
            },
            error: OnError,
        });
    }

    function loadSurcharge() {
        let data = {
            process: "getPrice",
            updateID: appUserID,
            inID:0
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onloadSurcharge,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    var arrLocation = new Array();
    function onloadSurcharge(data) {
        console.log(data);
        if (data && data.length > 0) {
            arrLocation = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.Name);          
                row.push('R '+item.Amount);
                row.push(item.nType == '1' ? "(%) Percentage" : "(R) Amount");       
                row.push(item.isActive == '1' ? "Active" : "Disabled");           
                if(row.length != 0)
                    arrData.push(row);
            }

            DTCharge.fnClearTable();
            if(arrData.length > 0)
                DTCharge.fnAddData(arrData);
        }
    }

    function getLocationData(inID) {
        getComboID("lkp_cities"
                        ,"RID"
                        ,"City"
                        ,"cbLocCity"
                        ,"ProvinceID",inID
                        ,false
                        ," City");
            
            getComboID("vwpricecat"
                        ,"RID"
                        ,"strPrice"
                        ,"cbLocPriceCat"
                        ,"ProvinceID",inID
                        ,false
                        ," Category");
        cbLookup(22,"cbLocRisk",false," Risk");
    }

    function viewLocation(locID) {
        $('#mdlAddLocation').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
        console.log(arrLocation);
        for (let i = 0; i < arrLocation.length; i++) {
            if(arrLocation[i].RID == locID){
                inID = locID;
                $("#cbLocProvince").val(arrLocation[i].ProvinceID).change();
                $("#cbLocCity").val(arrLocation[i].CityID).change();
                $("#cbLocDepot").val(arrLocation[i].DepotID).change();
                $("#cbLocPriceCat").val(arrLocation[i].PriceCat).change();
                $("#cbLocRisk").val(arrLocation[i].RiskID).change();
                $("#txtDepotNotes").val(arrLocation[i].Notes);
                //viewNotes();
            }
        }
    }