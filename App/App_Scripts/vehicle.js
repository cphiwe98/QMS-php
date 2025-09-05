let DTPetrol,DTDocuments,nVehicleID,nDrvID;
let DTVehicleFile,nRID,DTService,bIsActive;

$(document).ready(function(e) {
    checkSession();
    setupDT();

    $(document).on("click", "#tblVehicleMain tbody tr", function (event) { OnVehicleRowClicked(event, this); });
    $(document).on("click", "#tblDrivers tbody tr", function (event) { OnDriverDocRowClicked(event, this); });
    $(document).on("click", "#tblServiceHistory tbody tr", function (event) { OnServiceRowClicked(event, this); });
    $(document).on("click", "#tblIncidentHistory tbody tr", function (event) { OnIncidentRowClicked(event, this); });
    $(".parNav").on("click", function (e) { e.preventDefault(); OnClickButtons(this); });
    $("#cbClients").on("change", function (e) { e.preventDefault(); loadBarcodes(this.value); });
    $("#btnNewVehicle").on("click", function (e) { e.preventDefault(); onAddVehicle(); });
    $("#btnSaveVehicle").on("click", function (e) { e.preventDefault(); updateVehicle(); });
    $("#btnGenerateReport").on("click", function (e) { e.preventDefault(); loadAudit(); });
    $("#btnGetFile").on("click", function (e) { e.preventDefault(); onGetErrorFile(); });

    $("#btnNewFuel").on("click", function (e) { e.preventDefault(); onAddFuel(); });
    $("#btnSaveFuel").on("click", function (e) { e.preventDefault(); updateFuel(); });

    $("#tbDrivers").on("click", function (e) { e.preventDefault(); GetVehicleFuel(); });
    $("#btnNewDriver").on("click", function (e) { e.preventDefault(); onAddDriver(); });
    $("#btnSaveDriver").on("click", function (e) { e.preventDefault(); updateDriver(0); });
    $("#btnUpdateDriver").on("click", function (e) { e.preventDefault(); updateDriverRecord(); });

    $("#tbServices").on("click", function (e) { e.preventDefault(); GetVehicleService(); });
    $("#btnNewService").on("click", function (e) { e.preventDefault(); onAddService(); });
    $("#btnUpdateService").on("click", function (e) { e.preventDefault(); updateService(); });

    $("#btnNewIncident").on("click", function (e) { e.preventDefault(); onAddIncident(); });
    $("#btnUpdateIncident").on("click", function (e) { e.preventDefault(); updateIncident(); });
    $("#tbIncident").on("click", function (e) { e.preventDefault(); GetIncident(); });
    
    $("#btnUploadDocument").on("click", function (e) { e.preventDefault(); onClickUploadDocument(); });
    $("#tbDocuments").on("click", function (e) { e.preventDefault(); loadSystemDoc("Vehicle"); });

    $("#btnNewExpense").on("click", function (e) { e.preventDefault(); onAddExpense(); });
    $("#btnUpdateExpense").on("click", function (e) { e.preventDefault(); updateExpense(); });
    $("#tbExpense").on("click", function (e) { e.preventDefault(); onClickExpense(); });

    $("#btnNewKilometer").on("click", function (e) { e.preventDefault(); onAddKilometer(); });
    $("#btnUpdateKilometer").on("click", function (e) { e.preventDefault(); updateKilometer(); });


    $("#chkInjuries").on("change", function (e) { 
        e.preventDefault(); 
        if($('#chkInjuries').prop('checked')){
            $("#txtInjuryDetails").removeClass("hidden");
        }else
        {
            $("#txtInjuryDetails").addClass("hidden");
        }
    });

    $("#chkThirdPartyInvolved").on("change", function (e) { 
        e.preventDefault(); 
        if($('#chkThirdPartyInvolved').prop('checked')){
            $("#txtThirdPartyDetails").removeClass("hidden");

        }else
        {
            $("#txtThirdPartyDetails").addClass("hidden");
        }

    });
    $("#chkPoliceReportFiled").on("change", function (e) { 
        e.preventDefault(); 
        if($('#chkPoliceReportFiled').prop('checked')){
            $("#txtPoliceReportNumber").removeClass("hidden");
        }else
        {
            $("#txtPoliceReportNumber").addClass("hidden");
        }
    });

    $("#chkInsuranceClaimFiled").on("change", function (e) { 
        e.preventDefault(); 
        if($('#chkInsuranceClaimFiled').prop('checked')){
            $("#txtClaimNumber").removeClass("hidden");

        }else
        {
            $("#txtClaimNumber").addClass("hidden");
        }
    });


    $("#btnPasswordUpdate").on("click", function (e) { e.preventDefault(); onClickClientPassword(); });
    $("#btnUpdateUser").on("click", function (e) { e.preventDefault(); updateClientAcc(); });

});

    function setupDT(){
        tblDrivers();
        tblVehicleMain();
        tblDocument();
        tblServiceHistory();
        tblPetrol();
        tblDrvDoc();
        setupCombo();
        tblIncidentHistory();
        tblExpenses();
        tblKilometers();
    }


    function setupCombo(){
        getCombo("vwpeople","PeopleRID","UserName","AllDriver",true,"Driver");
        cbLookup(38 ,"cbMake",false,"Vehicle Make");
        cbLookup(39 ,"cbModel",false,"Vehicle Model");
        cbLookup(40 ,"cbCondition",false,"Vehicle Condition");
        cbLookup(41 ,"cbStatus",false,"Vehicle Status");
        cbLookup(33 ,"cbVehicleType",false,"Vehicle type");
        cbLookup(42 ,"cbTransmission",false,"Transmission");
        cbLookup(48 ,"cbInsurer",false,"Insurer");
        cbLookup(43 ,"cbFuelType",false,"Fuel Type");        
        cbLookup(46 ,"cbExpenseCategory",false,"Expense Category");
        cbLookup(44 ,"cbDocType",false,"Document Type");
        getCombo("lkp_documents","RID","format","cbDocFormat",false," file format");
        cbLookup(43 ,"cbIncidentType",false,"Incident Type");
        cbLookup(46,"cbProject",false," Project");
        cbLookup(44 ,"cbIncidentStatus",false,"Incident Status");

        GetVehicleFile(0);
    }


    
//--------------- Vehicle Management -----------------------//

    function tblVehicleMain() {

    var arrCols = [
        { "sTitle": "RID" },
        { "sTitle": "Registration" },
        { "sTitle": "Make" },
        { "sTitle": "Model" },
        { "sTitle": "Total Kilos." },
        { "sTitle": "Month Kilo" },
        { "sTitle": "Status" },
        { "sTitle": "Project" }
    ];
    DTVehicleFile = $("#tblVehicleMain").dataTable({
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

    function OnVehicleRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTVehicleFile.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            //
            viewVehicle(nRID);
        }
    }

    function GetVehicleFile(inID) {
        let data = {
            process: "getVehicle",
            inID : inID,
            updateID: appUserID
        };
        //console.log(data);
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onGetLoadVehicleFileSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
        GetVehicleDriver(inID);
    }

    function onGetLoadVehicleFileSuccess(data) {
        arrVehicle = data;
        DTVehicleFile.fnClearTable();
        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.Registration);
                row.push(item.strMake);
                row.push(item.strModel);
                row.push(item.InitialKilo+' KM');
                row.push('0'+' KM');
                row.push(item.strStatus);
                row.push(item.strProject);
                if(row.length != 0)
                    arrData.push(row);
            }


            if(arrData.length > 0)
                DTVehicleFile.fnAddData(arrData);
        }
    }

    function viewVehicle(inID) {
    console.log(arrVehicle);
        nVehicleID = inID;
        $(".nvItem").removeClass("hidden");
        for (let i = 0; i < arrVehicle.length; i++) {
            if(arrVehicle[i].RID == inID){
                nRID = arrVehicle[i].RID;
                $("#cbMake").val(arrVehicle[i].MakeID).change();
                $("#cbModel").val(arrVehicle[i].ModelID).change();
                $("#txtRegistration").val(arrVehicle[i].Registration);
                $("#txtKilometers").val(arrVehicle[i].InitialKilo);
                $("#txtRenewalDate").val(arrVehicle[i].RenewalDate);
                $("#cbStatus").val(arrVehicle[i].StatusID).change();
                $("#cbInsurer").val(arrVehicle[i].InsurerID).change();
                $("#txtPolicyNum").val(arrVehicle[i].PolicyNum);
                $("#cbVehicleType").val(arrVehicle[i].Type);
                $("#txtDateAcquired").val(arrVehicle[i].DateAquired);
                $("#txtVinNumber").val(arrVehicle[i].VinNumber);
                $("#txtEngenNum").val(arrVehicle[i].EngineNum);
                $("#txtColor").val(arrVehicle[i].Color);
                $("#cbTransmission").val(arrVehicle[i].TransmissionID).change();
                $("#cbFuelType").val(arrVehicle[i].FuelType).change();
                $("#txtNotes").val(arrVehicle[i].Notes);
                $("#chkIsActive").prop('checked',arrVehicle[i].isActive == "1" ? true : false);
                //viewNotes();

                $('#mdlVehicles').modal('show',
                    'handleUpdate',{
                        backdrop: 'static',
                        keyboard: false
                    });
            }
        }

    }

    function onAddVehicle() {
        nRID = 0;
        $('#mdlVehicles').modal('show',
            'handleUpdate',{
                backdrop: 'static',
                keyboard: false
            });
        $('#frmVehicle').trigger("reset");
        // $(".nvItem").addClass("hidden");
        $(".nvItem").removeClass("hidden");
    }

    function updateVehicle(){

        let data = {
            process: "vehicleUpdate",
            RID: nRID,
            cbMake: $("#cbMake").val(),
            cbModel: $("#cbModel").val(),
            txtRegistration: $("#txtRegistration").val(),
            txtDateAcquired: $("#txtDateAcquired").val(),
            txtVinNumber: $("#txtVinNumber").val(),
            txtEngenNum: $("#txtEngenNum").val(),
            txtColor: $("#txtColor").val(),
            cbTransmission: $("#cbTransmission").val(),
            cbInsurer: $("#cbInsurer").val(),
            txtPolicyNum: $("#txtPolicyNum").val(),
            txtKilometers: $("#txtKilometers").val(),
            txtRenewalDate: $("#txtRenewalDate").val(),
            cbVehicleType: $("#cbVehicleType").val(),
            cbFuelType: $("#cbFuelType").val(),
            txtNotes: $("#txtNotes").val(),
            status: $("#cbStatus").val(),
            cbProject: $("#cbProject").val(),
            isActive: $('#chkIsActive').prop("checked") ? 1 : 0,
            updateID: appUserID
        };
        console.log(data);
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: function (data1) {
                let data = data1[0];
                console.log(data);
                if(data.flag){
                    showToast(data.type,'tr',data.msg,data.title);

                    $('#mdlVehicles').modal('toggle');
                    $('#frmVehicle').trigger("reset");
                    GetVehicleFile(0);
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }



//--------------- Driver Management -----------------------//
    let DTDriverDoc;
    function tblDrivers() {

        var arrCols = [
            { "sTitle": "RID"},
            { "sTitle": "Name" },
            { "sTitle": "AddedBy" },
            { "sTitle": "Date Added" },
            { "sTitle": "" }
        ];
        DTDrivers = $("#tblDrivers").dataTable({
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

    function tblDrvDoc() {

        var arrCols = [
            { "sTitle": "RID"},
            { "sTitle": "Type" },
            { "sTitle": "Name" },
            { "sTitle": "AddedBy" },
            { "sTitle": "Date Added" },
            { "sTitle": "" }
        ];
        DTDriverDoc = $("#tblDrvDoc").dataTable({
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
            var rowData = DTDrivers.fnGetData(objTR);
            //console.log(JSON.stringify(rowData));
            if (rowData && rowData.length > 0) {
                var nRID = rowData[0];
                //
                viewLookups(nRID);
            }
        }

    function GetVehicleDriver() {
        let data = {
            process: "getVehicleDriver",
            inID : nVehicleID
        };
        console.log(data);
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onGetVehicleDriverSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onGetVehicleDriverSuccess(data) {
        DTDrivers.fnClearTable();
        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            $(".DriverFuel").empty();
            $(".DriverFuel").append('<option value="0">Select Driver</option>');
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];
                $(".DriverFuel").append('<option value="'+item.DriverID+'">'+item.strDriver+'</option>');
                row.push(item.DriverID);
                row.push(item.strDriver);
                row.push(item.strCreatedBy);
                row.push(item.strDateCreated);
                row.push('<button class="btn btn-danger"><i class="fa fa-trash"></i></button> ');
                if(row.length != 0)
                    arrData.push(row);
            }


            if(arrData.length > 0)
                DTDrivers.fnAddData(arrData);
        }
    }

    function onAddDriver() {
        nRID = 0;
        $('#mdlDrivers').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
        ('#frmDriverKilo').trigger("reset");
    }

    function updateDriver(nRID){

        let data = {
            process: "vehicleDriverUpdate",
            RID: nRID,
            nVehicleID: nVehicleID,
            nDriverID: $("#cbDriver").val(),
            strNotes: $("#txtDriverNotes").val(),
            bStatus: $('#chkIsDriverActive').prop("checked") ? 1 : 0,
            updateID: appUserID
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: function (data1) {
                let data = data1[0];
                if(data.flag){
                    showToast(data.type,'tr',data.msg,data.title);

                    $('#mdlDrivers').modal('toggle');
                    GetVehicleFuel();
                    //$('#mdlVehicles').modal('toggle');
                    //loadLookups($("#cbLookupFam").val());
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }

    function OnDriverDocRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTDrivers.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            //
            viewDriver(nRID);
        }
    }

    function viewDriver(inID) {

        nDrvID = inID;
        $("#cbaDriver").val(inID).change();
        // for (let i = 0; i < arrLookups.length; i++) {
        //     if(arrLookups[i].RID == inID){
        //         nRID = arrLookups[i].RID;
        //         //nFamRID = arrLookups[i].RID
        //         $("#txtLookup").val(arrLookups[i].Name);
        //         //$("#email").val(arrLookups[i].Email);
        //         $('input[type="checkbox"]').prop('checked',arrLookups[i].isActive == "1" ? true : false);
        //         //viewNotes();
        //     }
        // }
        $('#mdlDriverDetails').modal('show',
            'handleUpdate',{
                backdrop: 'static',
                keyboard: false
            });
    }

    function updateDriverRecord(){

    let data = {
        process: "DriverRecordUpdate",
        nDriverID: nDrvID,
        nLicenceID: $("#cbLicence").val(),
        dLicenseRenewal: $("#txtLicenseRenewal").val(),
        strNotes: $("#txtDriverRecordNotes").val(),
        bStatus: $('#chkIsDriverRecordActive').prop("checked") ? 1 : 0,
        updateID: appUserID
    };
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

                $('#mdlDriverDetails').modal('toggle');
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}
//--------------- Vehicle Service -----------------------//
let DTServiceDoc,arrService;
    function tblServiceDoc() {

        var arrCols = [
            { "sTitle": "RID"},
            { "sTitle": "Type" },
            { "sTitle": "Name" },
            { "sTitle": "AddedBy" },
            { "sTitle": "Date Added" },
            { "sTitle": "" }
        ];
        DTServiceDoc = $("#tblServiceDoc").dataTable({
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

    function tblServiceHistory() {

            var arrCols = [
                { "sTitle": "RID"},
                { "sTitle": "Serviced Type" },
                { "sTitle": "Serviced By" },
                { "sTitle": "Service Date" },
                { "sTitle": "Cost" },
                { "sTitle": "Kilometers" },
                { "sTitle": "Date Added" },
                { "sTitle": "Next Service Date" }
            ];
            DTService = $("#tblServiceHistory").dataTable({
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

    function OnServiceRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTService.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            //
            viewService(nRID);
        }
    }


    function onAddService() {
        nRID = 0;
        tblServiceDoc();

        $('#mdlVehicleService').modal('show',
            'handleUpdate',{
                backdrop: 'static',
                keyboard: false
            });
        $('#frmService').trigger("reset");
    }

    function updateService(){

        let data = {
            process: "vehicleServiceUpdate",
            nRID: nRID,
            nVehicleID: nVehicleID,
            nServicetype: $("#cbServicetype").val(),
            strServicedBy: $("#txtServicedBy").val(),
            dServiceDate: $("#txtServiceDate").val(),
            strServiceCost: $("#txtServiceCost").val(),
            strServiceKilos: $("#txtServiceKilos").val(),
            dNextService: $("#txtNextService").val(),
            strNotes: $("#txtServiceNotes").val(),
            updateID: appUserID
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: function (data1) {
                let data = data1[0];
                if(data.flag){
                    showToast(data.type,'tr',data.msg,data.title);

                    $('#mdlVehicleService').modal('toggle');
                    //loadLookups($("#cbLookupFam").val());
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }

    function GetVehicleService() {
        let data = {
            process: "getVehicleService",
            inID : nVehicleID,
            updateID: appUserID
        };
        //console.log(data);
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onGetGetVehicleServiceSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onGetGetVehicleServiceSuccess(data) {
    arrService = data;
    console.log(arrService);
    DTService.fnClearTable();
    if (data && data.length > 0) {
        var arrData = new Array();
        var row;
        for (var i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];

            row.push(item.RID);
            row.push(item.strServiceType);
            row.push(item.ServicedBy);
            row.push(item.strServiceDate);
            row.push(item.Cost);
            row.push(item.Kilos);
            row.push(item.strDateCreated);
            row.push(item.strNextService);
            if(row.length != 0)
                arrData.push(row);
        }


        if(arrData.length > 0)
            DTService.fnAddData(arrData);
    }
    cbLookup(42 ,"cbServicetype",false,"Service Type");

        
    }

    function viewService(inID) {

        for (let i = 0; i < arrService.length; i++) {
            if(arrService[i].RID == inID){
                nRID = arrService[i].RID;
                $("#cbServicetype").val(arrService[i].Servicetype).change();
                $("#txtServicedBy").val(arrService[i].ServicedBy);
                $("#txtServiceDate").val(arrService[i].strServiceDate);
                $("#txtServiceCost").val(arrService[i].Cost);
                $("#txtServiceKilos").val(arrService[i].Kilos);
                $("#txtNextService").val(arrService[i].strNextService);
                $("#txtServiceNotes").val(arrService[i].Notes);
            }
        }
        $('#mdlVehicleService').modal('show',
            'handleUpdate',{
                backdrop: 'static',
                keyboard: false
            });

    }
//================= Vehicles   ====================//
    
    var arrVehicle = new Array();

    


//===================== Fuel management =================
    
    function tblPetrol() {

        var arrCols = [
            { "sTitle": "RID"},
            { "sTitle": "Driver" },
            { "sTitle": "Fuel Supplier" },
            { "sTitle": "Amount (R)" },
            { "sTitle": "Date Added" }
        ];
        DTPetrol = $("#tblPetrol").dataTable({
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

    function OnVehicleFuelRowClicked(event, objTR) {
            $(event.target).parent().parent().find("td").removeClass('selected');
            $(event.target).parent().find("td").addClass('selected');
            var rowData = DTPetrol.fnGetData(objTR);
            //console.log(JSON.stringify(rowData));
            if (rowData && rowData.length > 0) {
                var nRID = rowData[0];
                //
                viewDriver(nRID);
            }
        }

    function onAddFuel() {
    nRID = 0;
    $('#mdlFuel').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
    }

    function updateFuel(){

    let data = {
        process: "updateFuel",
        RID: nRID,
        nVehicleID: nVehicleID,
        nSupplierID: $("#cbSupplierFuel").val(),
        nDriverID: $("#cbDriverFuel").val(),
        nFuelAmnt: $("#txtFuelAmnt").val(),
        dFuelDate: $("#txtFuelDate").val(),
        strNotes: $("#txtFuelNotes").val(),
        updateID: appUserID
    };
    console.log(data)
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

                $('#mdlFuel').modal('toggle');

            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
    }

    function GetVehicleFuel() {
        let data = {
            process: "getVehicleFuel",
            inID : nVehicleID,
            updateID: appUserID
        };
        //console.log(data);
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onGetVehicleFuelSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
        GetVehicleDriver();
    }

    function onGetVehicleFuelSuccess(data) {
    //onsole.log(data);
        DTPetrol.fnClearTable();
    if (data && data.length > 0) {
        var arrData = new Array();
        var row;
        for (var i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];

            row.push(item.RID);
            row.push(item.strDriver);
            row.push(item.strSupplier);
            row.push('R'+item.Amount);
            row.push(item.strDateCreated);
            if(row.length != 0)
                arrData.push(row);
        }


        if(arrData.length > 0)
            DTPetrol.fnAddData(arrData);
    }

        cbLookup(40 ,"cbSupplierFuel",false,"Fuel Supplier");
        cbLookup(41 ,"cbLicence",false,"Licence Type");
    }

//--------------- Vehicle Incidents -----------------------//
let DTIncidentDoc,DTIncidents
    function OnIncidentRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTIncidents.fnGetData(objTR);
        console.log(rowData);
        viewIncident(rowData[0]);
    }

    function tblIncidentDoc() {


        var arrCols = [
            { "sTitle": "RID"},
            { "sTitle": "Type" },
            { "sTitle": "Name" },
            { "sTitle": "AddedBy" },
            { "sTitle": "Date Added" },
            { "sTitle": "" }
        ];
        DTServiceDoc = $("#tblServiceDoc").dataTable({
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

    function tblIncidentHistory() {

        var arrCols = [
            { "sTitle": "RID"},
            { "sTitle": "Incident Type" },
            { "sTitle": "Incident Date and time" },
            { "sTitle": "Driver" },
            { "sTitle": "Date Added" },
            { "sTitle": "Added By" },
            { "sTitle": "Injuries" },
            { "sTitle": "Status" }
        ];
        DTIncidents = $("#tblIncidentHistory").dataTable({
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

    function onAddIncident() {
        nRID = 0;
        
        // tblIncidentDoc();

        $('#mdlVehicleIncident').modal('show',
            'handleUpdate',{
                backdrop: 'static',
                keyboard: false
            });
        $('#frmIncident').trigger("reset");
    }

    function updateIncident(){

        let data = {
            process: "vehicleIncidentUpdate",
            nRID: nRID,
            nVehicleID: nVehicleID,
            cbIncidentDriver: $("#cbIncidentDriver").val(),
            txtIncidentDate: $("#txtIncidentDate").val(),
            txtIncidentTime: $("#txtIncidentTime").val(),
            cbIncidentType: $("#cbIncidentType").val(),
            txtIncidentLocation: $("#txtIncidentLocation").val(),
            txtIncidentDescription: $("#txtIncidentDescription").val(),
            txtDamageDetails: $("#txtDamageDetails").val(),
            chkInjuries: $("#chkInjuries").prop("checked") ? 1 : 0,
            txtInjuryDetails: $("#txtInjuryDetails").val(),
            chkThirdPartyInvolved: $("#chkThirdPartyInvolved").prop("checked") ? 1 : 0,
            txtThirdPartyDetails: $("#txtThirdPartyDetails").val(),
            chkPoliceReportFiled: $("#chkPoliceReportFiled").prop("checked") ? 1 : 0,
            txtPoliceReportNumber: $("#txtPoliceReportNumber").val(),
            chkInsuranceClaimFiled: $("#chkInsuranceClaimFiled").prop("checked") ? 1 : 0,
            txtClaimNumber: $("#txtClaimNumber").val(),
            txtRepairCost: $("#txtRepairCost").val(),
            txtDowntime: $("#txtDowntime").val(),
            cbIncidentStatus: $("#cbIncidentStatus").val(),
            txtNotes: $("#txtNotes").val(),
            updateID: appUserID
        };
        console.log(data)


        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: function (data1) {
                let data = data1[0];
                if(data.flag){
                    showToast(data.type,'tr',data.msg,data.title);
    
                    $('#mdlVehicleIncident').modal('toggle');
    
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }

    function GetIncident() {
        let data = {
            process: "getVehicleIncident",
            inID : nVehicleID,
            updateID: appUserID
        };
        //console.log(data);
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onGetIncidentSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onGetIncidentSuccess(data) {
        arrIncident = data;
    DTIncidents.fnClearTable();
    if (data && data.length > 0) {
        var arrData = new Array();

        var row;
        for (var i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];

            row.push(item.RID);
            row.push(item.strIncidentType);
            row.push(item.IncidentDate+':'+item.IncidentTime);
            row.push(item.strDriver);
            row.push(item.strDateCreated);
            row.push(item.strCreatedBy);
            row.push(item.Injuries == 1 ? 'Yes' : 'No');
            row.push(item.strIncidentStatus);
            if(row.length != 0)
                arrData.push(row);
        }


        if(arrData.length > 0)
            DTIncidents.fnAddData(arrData);
    }

        
    }

    function viewIncident(inID) {
        console.log(arrIncident);
        for (let i = 0; i < arrIncident.length; i++) {
            if(arrIncident[i].RID == inID){

                nRID = arrIncident[i].RID;
                $("#cbIncidentType").val(arrIncident[i].IncidentType).change();
                $("#txtIncidentDate").val(arrIncident[i].IncidentDate);
                $("#txtIncidentTime").val(arrIncident[i].IncidentTime);
                $("#txtIncidentLocation").val(arrIncident[i].Location);
                $("#txtIncidentDescription").val(arrIncident[i].Description);
                $("#txtDamageDetails").val(arrIncident[i].DamageDetails);
                $("#txtInjuryDetails").val(arrIncident[i].Injuries);
                $("#txtThirdPartyDetails").val(arrIncident[i].ThirdPartyDetails);
                $("#txtPoliceReportNumber").val(arrIncident[i].PoliceReportNumber);
                $("#txtClaimNumber").val(arrIncident[i].ClaimNumber);
                $("#txtRepairCost").val(arrIncident[i].RepairCost);
                $("#txtDowntime").val(arrIncident[i].Downtime);
                $("#txtNotes").val(arrIncident[i].Notes);

            }
        }
        $('#mdlVehicleIncident').modal('show',
            'handleUpdate',{
                backdrop: 'static',
                keyboard: false
            });


    }
    //===================== Documents =================
    
    function tblDocument() {
            
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Document Type" },
            { "sTitle": "Filename" },
            { "sTitle": "Date Uploaded" },
            { "sTitle": "UploadedBy" },
            { "sTitle": "Action" }
        ];
        DTDocuments = $("#tblDocument").dataTable({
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

    function onClickUploadDocument() {
        // Validate required fields
        if ($("#cbdocFormat").val() == 0 || !$('#fileDocument')[0].files[0]) {
            showToast('warning', 'tr', "Please make sure all required fields are filled/Selected", "Incomplete Form");
            return;
        }

        // Build form data
        var formData = new FormData();
        formData.append('nRefID', nVehicleID);
        formData.append('strSubRef', 'Vehicle');
        formData.append('nFormatID', $('#cbDocFormat').find(":selected").val());
        formData.append('strReviewDate', $('#txtDocReview').val());
        formData.append('strModule', 'Vehicle');
        formData.append('nTypeID', $('#cbDocType').find(":selected").val());
        formData.append('file', $('#fileDocument')[0].files[0]);
        formData.append('strDescription', $('#txtDocSummary').val());
        formData.append('updateID', appUserID);
        formData.append('process', "uploadSysDoc");

        // Submit form data
        $.ajax({
            type: 'post',
            url: 'app_data/service.php',
            beforeSend: function() {
                BlockUI();
            },
            data: formData,
            success: function(response) {
                let data = JSON.parse(response);
                
                if (data[0].flag) {
                    // Success - show alert and refresh
                    Swal.fire(
                        data[0].title,
                        data[0].msg,
                        data[0].type
                    );
                    $('#mdlDocuments').modal('toggle');
                    //loadSystemDoc();
                } else {
                    // Error - show toast
                    showToast(data[0].type, 'tr', data[0].msg, data[0].title);
                }
            },
            processData: false,
            contentType: false,
            error: OnError,
            complete: function() {
                UnBlockUI();
            }
        });
    }

    function loadSystemDoc(strType) {
        let data = {
            "process": "getDocuments",
            refID: nVehicleID,
            strModule: "Vehicle",
            strSubRef: strType,
            updateID: appUserID

        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessLoadSystemDoc,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessLoadSystemDoc(arrDocuments) {
    console.log(arrDocuments);
    DTDocuments.fnClearTable();
    if (arrDocuments && arrDocuments.length > 0) {
        $("#lblAttachments").html(arrDocuments.length);
        var arrData = new Array();
        var row;
        for (var i = 0; i < arrDocuments.length; i++) {
            row = new Array();

            var item = arrDocuments[i];
            row.push(item.RID);
            row.push(item.strType);
            row.push('<a href="plugin/' + item.fileName +'"  target="_blank"> <img src="assets/img/icons/pdf.png" alt="' + item.format+'" />' + item.originalName +'</a>');
            row.push(item.DateUploaded);
            row.push(item.UserName);
            row.push('<button onclick="onClickDeleteDoc('+item.RID+',\'' + item.fileName +'\',\'' + item.originalName +'\')" class="btn btn-danger btn-flat delete"><span class="fa fa-trash"></span> </button>');
            arrData.push(row);

           
        }
        DTDocuments.fnClearTable();
        DTDocuments.fnAddData(arrData);
    }
    }

    function onClickDeleteDoc(inDoc,inFileName,inName) {
        console.log(inDoc,inFileName);
        $("#lblDelDoc").text(inName);
        nDoc = inDoc;
        strFileName = inFileName;
        $("#mdlDelDocument").modal('show','static');
    
    }

    function onClickConfirmDelete() {
        let data = {
            process: "delDocument",
            nDocID: nDoc,
            strFilename: strFileName,
            updateID: appUserID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:loginURL,
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                //let data = data1[0];
                console.log(data);
                if(data.flag){
                    showToast(data.type,'tr',data.msg,data.title);
                    $('#mdlDelDocument').modal('toggle'); 
                    loadSystemDoc()
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    //===================== Misc Costs management =================
    let DtExpenses,DtKilometers;
        function tblExpenses() {

            var arrCols = [
                { "sTitle": "RID"},
                { "sTitle": "Category" },
                { "sTitle": "Amount (R)" },
                { "sTitle": "Expense Date" },
                { "sTitle": "Added By" },
                { "sTitle": "Doc" }
            ];
            DtExpenses = $("#tblExpenses").dataTable({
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

        function tblKilometers() {

            var arrCols = [
                { "sTitle": "RID"},
                { "sTitle": "Kilometers" },
                { "sTitle": "Date" },
                { "sTitle": "Added By" }
            ];
            DtKilometers = $("#tblKilometers").dataTable({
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

        function onClickExpense() {
            GetVehicleExpense();
            GetVehicleKilos();
        }

        function OnExpenseRowClicked(event, objTR) {
                $(event.target).parent().parent().find("td").removeClass('selected');
                $(event.target).parent().find("td").addClass('selected');
                var rowData = DTPetrol.fnGetData(objTR);
                //console.log(JSON.stringify(rowData));
                if (rowData && rowData.length > 0) {
                    var nRID = rowData[0];
                    //
                    viewDriver(nRID);
                }
            }

        function onAddExpense() {
        nRID = 0;
        $('#mdlExpense').modal('show',
            'handleUpdate',{

                backdrop: 'static',
                keyboard: false
            });
        }

        function updateExpense(){
            // Validate required fields
            if ($("#cbExpenseCategory").val() == 0 || !$('#txtExpenseAmnt').val()) {
                showToast('warning', 'tr', "Please make sure all required fields are filled/Selected", "Incomplete Form");

                return;
            }

            // Build form data
            var formData = new FormData();
            formData.append('nRID', nRID);
            formData.append('nVehicleID', nVehicleID);
            formData.append('inCategoryID', $('#cbExpenseCategory').find(":selected").val());
            formData.append('nDriverID', $("#cbDriverCost").val());
            formData.append('nCost', $('#txtExpenseAmnt').val());

            formData.append('strExpenseDate', $('#txtExpenseDate').val());
            formData.append('file', $('#fileReceipt')[0].files[0]);
            formData.append('strExpenseNotes', $('#txtExpenseNotes').val());
            formData.append('updateID', appUserID);
            formData.append('process', "uploadExpense");


            // Submit form data
            $.ajax({
                type: 'post',
                url: 'app_data/service.php',
                beforeSend: function() {
                    BlockUI();
                },
                data: formData,
                success: function(response) {
                    let data = JSON.parse(response);
                    
                    if (data[0].flag) {
                        // Success - show alert and refresh
                        showToast(data[0].type, 'tc', data[0].msg, data[0].title);

                        $('#mdlExpense').modal('toggle');
                        $('#frmExpense').trigger("reset");
                        GetVehicleExpense();
                    } else {
                        // Error - show toast
                        showToast(data[0].type, 'tr', data[0].msg, data[0].title);
                    }
                },
                processData: false,
                contentType: false,
                error: OnError,
                complete: function() {
                    UnBlockUI();
                }
            });
        }

        function updateKilometers(){

        let data = {
            process: "updateExpense",
            RID: nRID,
            nVehicleID: nVehicleID,
            nSupplierID: $("#cbSupplierFuel").val(),

            nDriverID: $("#cbDriverFuel").val(),
            nFuelAmnt: $("#txtFuelAmnt").val(),
            dFuelDate: $("#txtFuelDate").val(),
            strNotes: $("#txtFuelNotes").val(),
            updateID: appUserID
        };
        console.log(data)
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: function (data1) {
                let data = data1[0];
                if(data.flag){
                    showToast(data.type,'tr',data.msg,data.title);

                    $('#mdlFuel').modal('toggle');

                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
        }

        function GetVehicleExpense() {
            let data = {
                process: "getVehicleExpense",
                inID : nVehicleID,
                updateID: appUserID

            };
            //console.log(data);
            $.ajax({
                type:"POST",
                url:"app_data/service.php",
                beforeSend: function () {
                    BlockUI();
                },
                dataType: "json",
                data: $.param(data),
                success: onGetVehicleExpenseSuccess,
                error : OnError,
                complete: function () {
                    UnBlockUI();
                }

            });
        }

        function onGetVehicleExpenseSuccess(data) {
            console.log(data);
            DtExpenses.fnClearTable();


        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.strCategory);
                row.push('R'+item.Amnt);
                row.push(item.strDateCreated);
                row.push(item.strCreatedBy);
                row.push(item.fileName != "none" ? '<a href="plugin/' + item.fileName +'"  target="_blank"> <img src="assets/img/icons/pdf.png" alt="' + item.format+'" />' + item.OriginalFilename +'</a>' : '');
                if(row.length != 0)


                    arrData.push(row);
            }


            if(arrData.length > 0)
                DtExpenses.fnAddData(arrData);

        }
        //GetVehicleExpense();
        }

        function onAddKilometer() {
            nRID = 0;
            $('#mdlKilometers').modal('show',
                'handleUpdate',{

        
                    backdrop: 'static',
                    keyboard: false
                });
            }
        
        function updateKilometer(){

            let data = {
                process: "updateKilometer",
                nRID: nRID,
                nVehicleID: nVehicleID,
                nKilometers: $("#txtMonthKilos").val(),
                dKilometersDate: $("#txtKiloDate").val(),
                strNotes: $("#txtKiloNotes").val(),
                updateID: appUserID


            };
            console.log(data)
            $.ajax({
                type:"POST",
                url:"app_data/service.php",
                dataType: "json",
                data: $.param(data),
                success: function (data1) {
                    let data = data1[0];
                    if(data.flag){
                        showToast(data.type,'tc',data.msg,data.title);
                        $('#mdlKilometers').modal('toggle');
                        $('#frmKilometers').trigger("reset");
                        GetVehicleKilos();
                    }else {
                        showToast(data.type,'tr',data.msg,data.title);
                    }
                },
                error : OnError
            });
            }

        function GetVehicleKilos() {
            let data = {
                process: "getVehicleKilos",
                inID : nVehicleID,
                updateID: appUserID

    
            };
            //console.log(data);
            $.ajax({
                type:"POST",
                url:"app_data/service.php",
                beforeSend: function () {
                    BlockUI();
                },
                dataType: "json",
                data: $.param(data),
                success: onGetVehicleKilosSuccess,
                error : OnError,
                complete: function () {
                    UnBlockUI();
                }

    
            });
        }

        function onGetVehicleKilosSuccess(data) {
        //onsole.log(data);
            DtKilometers.fnClearTable();

        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];
                row.push(item.RID);
                row.push(item.Kilos);
                row.push(item.strKilosDate);
                row.push(item.strCreatedBy);
                if(row.length != 0)
    
                    arrData.push(row);
            }

            if(arrData.length > 0)
                DtKilometers.fnAddData(arrData);
        }
        //GetVehicleKilos();
        }

        