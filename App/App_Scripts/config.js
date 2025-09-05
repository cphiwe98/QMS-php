let DTClientBarcodes,DTAuditLogs,DTSystemModules;
let DTLookups, nRID, nFamRID, bIsActive, externalUser;

$(document).ready(function (e) {
    query = getParams(document.location.search);
    console.log("query: ", query.externalUser);
    console.log("query: ", query);
    if (query.externalUser) {
        $('#internalMenu').hide();
        $('#clientMenu').show();
    } else {
        $('#internalMenu').show();
        $('#clientMenu').hide();
    }

    $(document).on("click", "#tblLookups tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });
    $(document).on("click", "#tblLookupFamily tbody tr", function (event) { OnSysFamilyRowClicked(event, this); });
    $(document).on("click", "#tblSystemModules tbody tr", function (event) { OnAccessRowClicked(event, this); });
    $(".parNav").on("click", function (e) { e.preventDefault(); OnClickButtons(this); });
    $("#btnSaveLookup").on("click", function (e) { e.preventDefault(); updateLookups(); });
    $("#btnSaveFamLookup").on("click", function (e) { e.preventDefault(); updateFamilyLookups(); });
    $("#cbClients").on("change", function (e) { e.preventDefault(); loadBarcodes(this.value); });
    $("#btnNewLooup").on("click", function (e) { e.preventDefault(); onAddLookup(); });
    $("#btnNewFamLookup").on("click", function (e) { e.preventDefault(); onAddFamLookup(); });
    $("#btnNewAccess").on("click", function (e) { e.preventDefault(); onAddAccess(); });
    $("#btnSaveAccess").on("click", function (e) { e.preventDefault(); updateAccess(); });
    $("#btnGenerateReport").on("click", function (e) { e.preventDefault(); loadAudit(); });
    $("#btnGetFile").on("click", function (e) { e.preventDefault(); onGetErrorFile(); });

    $("#btnProcessData").on("click", function (e) { e.preventDefault(); onProcessTowns(); });
    $("#btnLoadLookup").on("click", function (e) { e.preventDefault(); loadSysFamLookups(); });

    //checkSession();    
    setupDT();

    $(".isAdmin").addClass("active");
    $("#btnPasswordUpdate").on("click", function (e) { e.preventDefault(); onClickClientPassword(); });
    $("#btnUpdateUser").on("click", function (e) { e.preventDefault(); updateClientAcc(); });

    $("#cbLookupFam").on("change", function (e) { 
        e.preventDefault(); 
        loadLookups(this.value); 
    });

    $("#cbModules").on("change", function (e) { 
        e.preventDefault(); 
        loadAccess(this.value); 
    });

    //console.log(menuData)
    //generateMenu(menuData)

});





    function setupDT(){
        tblSystemLookups();
        tblLookupFamily();
        tblSysAudit();
        tblSystemModules();
        setupCombo();

    }

    function setupCombo(){
        getCombo("sys_icons","Icon_Code","Icon_Name","cbIcon",false,"Icon");
        getCombo("business","RID","Name","cbClients",false,"Client");
        getCombo("sys_family","FamilyID","Name","cbLookupFam",false,"Lookup type")
        cbLookup(27 ,"cbSubModule",false,"Sub module");
        cbLookup(30 ,"Modules",true,"Module");
        cbLookup(6 ,"cbSysRole",false,"System Role");
        
    }

    function tblSysAudit() {
        
        var arrCols = [
            { "sTitle": "User" },
            { "sTitle": "Module" },
            { "sTitle": "Action" },
            { "sTitle": "Description." },
            { "sTitle": "Date Created" }
        ];
        DTAuditLogs = $("#tblAuditLogs").dataTable({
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

    function tblSystemLookups() {
        
        var arrCols = [
            { "sTitle": "RID"},
            { "sTitle": "Description" },
            { "sTitle": "Status" },
        ];
        DTLookups = $("#tblLookups").dataTable({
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

//--------------- Lookups -----------------------//
    function OnContentsRowDoubleClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTLookups.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            //
            viewLookups(nRID);
        }
    }

    function loadLookups(inID) {
        let data = {
            process: "getLookups",
            inFamID : inID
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
            success: setLookups,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    var arrLookups = new Array();
    function setLookups(data) {
        console.log(data);
        arrLookups = data;
        DTLookups.fnClearTable();
        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.Name);
                row.push(item.isActive == "0" ? '<span style="color : red;font-weight: bold"><i class="fa fa-close"></i> </span>' : '<span style="color : green"><i class="fa fa-check"></i></span>' );
                if(row.length != 0)
                    arrData.push(row);
            }

            
            if(arrData.length > 0)
                DTLookups.fnAddData(arrData);
        }
    }

    function viewLookups(inID) {
        
        console.log(arrLookups);
        for (let i = 0; i < arrLookups.length; i++) {
            if(arrLookups[i].RID == inID){
                nRID = arrLookups[i].RID;
                //nFamRID = arrLookups[i].RID
                $("#txtLookup").val(arrLookups[i].Name);
                //$("#email").val(arrLookups[i].Email);
                $('input[type="checkbox"]').prop('checked',arrLookups[i].isActive == "1" ? true : false);
                //viewNotes();
            }
        }
        $('#mdlLookups').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
    }

    function onAddLookup() {
        nRID = 0;
        $('#mdlLookups').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
    }

    function updateLookups(){

        let data = {
            process: "updateLookups",
            RID: nRID,
            nFamRID: $("#cbLookupFam").val(),
            strLookup: $("#txtLookup").val(),
            status: $('#chkIsActive').prop("checked") ? 1 : 0,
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
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );

                    $('#mdlLookups').modal('toggle');
                    loadLookups($("#cbLookupFam").val());
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }

function tblLookupFamily() {

    var arrCols = [
        { "sTitle": "RID"},
        { "sTitle": "Family RID" },
        { "sTitle": "Description" }
    ];
    DTFamilyLookup = $("#tblLookupFamily").dataTable({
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


var arrFamilyLookups = new Array();

function OnSysFamilyRowClicked(event, objTR) {
    $(event.target).parent().parent().find("td").removeClass('selected');
    $(event.target).parent().find("td").addClass('selected');
    var rowData = DTFamilyLookup.fnGetData(objTR);
    if (rowData && rowData.length > 0) {
        var nRID = rowData[0];
        //
        viewFamLookups(nRID);
    }
}

function loadSysFamLookups() {
    let data = {
        process: "getSysFamLookups",
        inFamID : 0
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
        success: setSysFamLookups,
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function setSysFamLookups(data) {
    console.log(data);
    arrFamilyLookups = data;
    DTFamilyLookup.fnClearTable();
    if (data && data.length > 0) {
        var arrData = new Array();
        var row;
        for (var i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];

            row.push(item.RID);
            row.push(item.FamilyID);
            row.push(item.Name);
            if(row.length != 0)
                arrData.push(row);
        }


        if(arrData.length > 0)
            DTFamilyLookup.fnAddData(arrData);
    }
}

function viewFamLookups(inID) {

    console.log(arrFamilyLookups);
    for (let i = 0; i < arrFamilyLookups.length; i++) {
        if(arrFamilyLookups[i].RID == inID){
            nRID = arrFamilyLookups[i].RID;
            $("#txtFamLookup").val(arrFamilyLookups[i].Name);
        }
    }
    $('#mdlFamLookups').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
}

function onAddFamLookup() {
    nRID = 0;
    $("#txtFamLookup").val("");
    $('#mdlFamLookups').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
}

function updateFamilyLookups(){

    if( $("#txtFamLookup").val() == ""){
        showToast('warning','tr',"Please enter a lookup family description","Lookup Description ");
        return;
    }
    let data = {
        process: "updateFamilyLookups",
        RID: nRID,
        strLookup: $("#txtFamLookup").val(),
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
            if(data.flag){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );

                $('#mdlFamLookups').modal('toggle');
                setupCombo();
                loadSysFamLookups();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}
//--------------- Lookups -----------------------//

    function loadAudit() {

        if ($("#txtDateFrom").val() == "" || $("#txtDateTo").val() == "") {
            showToast('warning', 'tr', "Please enter search date ranges", "Search Parameters");
            return;
        }

        if($("#txtDateFrom").val() > $("#txtDateTo").val())
        {
            showToast('info', 'tr', "Report end date cannot be before Report start date", "Conflicting dates");
            return;
        }

        let data = {
            dateFrom: $("#txtDateFrom").val(),
            dateTo: $("#txtDateTo").val(),
            updateBy: appUserID,
            process: "getSysAudit"
        };
        console.log(data);
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: setAudits,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function setAudits(data){
        console.log(data);
        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();

                var item = data[i];
                row.push(item.Username);
                row.push(item.Module);
                row.push(item.Action);
                row.push(item.DESCRIPTION);
                row.push(item.EventDate);
                arrData.push(row);
            }
            DTAuditLogs.fnClearTable();
            DTAuditLogs.fnAddData(arrData);
        }
    }

//--------------- Error Log -----------------------//

    function onGetErrorFile(){

        let data = {
            process: "getErrorLog"
        };

        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                console.log(data[0]);
                $("#divError").html("");
                $("#divError").html(data[0]);
            },
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }


//================= System Modules ====================//
    function tblSystemModules() {
            
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Role" },
            { "sTitle": "Sub Module" },
            { "sTitle": "Status" }
        ];
        DTSystemModules = $("#tblSystemModules").dataTable({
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

    function OnAccessRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTSystemModules.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            //
            viewAccess(nRID);
        }
    }

    function loadAccess(inID) {
        let data = {
            process: "getAccess",
            inID : inID,
            updateID : appUserID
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
            success: onLoadAccessSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    var arrAccess = new Array();
    function onLoadAccessSuccess(data) {
        console.log(data);
        arrAccess = data;
        DTSystemModules.fnClearTable();
        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.strRole);
                row.push(item.strSubModule);
                row.push(item.isActive == "0" ? '<span style="color : red;font-weight: bold"><i class="fa fa-close"></i> </span>' : '<span style="color : green"><i class="fa fa-check"></i></span>' );
                if(row.length != 0)
                    arrData.push(row);
            }

            
            if(arrData.length > 0)
                DTSystemModules.fnAddData(arrData);
        }
    }

    function viewAccess(inID) {
        
        console.log(arrAccess);
        for (let i = 0; i < arrAccess.length; i++) {
            if(arrAccess[i].RID == inID){
                nRID = arrAccess[i].RID;
                $("#cbSysRole").val(arrAccess[i].RoleID).change();
                $("#cbModule").val(arrAccess[i].Module).change();
                $("#cbSubModule").val(arrAccess[i].SubModule).change();
                $("#cbIcon").val(arrAccess[i].iconClass).change();
                $("#txtUrl").val(arrAccess[i].url);
                $("#txtAccessNotes").val(arrAccess[i].Notes);
                $("#chkIsSubActive").prop('checked',arrAccess[i].isActive == "1" ? true : false);
                //viewNotes();

                $('#mdlModules').modal('show',
                    'handleUpdate',{
                        backdrop: 'static',
                        keyboard: false
                    });
            }
        }
        
    }

    function onAddAccess() {
        nRID = 0;
        $('#mdlModules').modal('show',
        'handleUpdate',{
            backdrop: 'static',
            keyboard: false
        });
        $('#frmAccess').trigger("reset");
    }

    function updateAccess(){

        let data = {
            process: "updateAccess",
            RID: nRID,
            nRoleID: $("#cbSysRole").val(),
            nModule: $("#cbModule").val(),
            nSubModule: $("#cbSubModule").val(),
            strURL: $("#txtUrl").val(),
            strIcon: $("#cbIcon").val(),
            strNotes: $("#txtAccessNotes").val(),
            status: $('#chkIsSubActive').prop("checked") ? 1 : 0,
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
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );

                    $('#mdlModules').modal('toggle');
                    loadAccess($("#cbModules").val());
                    $('#frmAccess').trigger("reset");
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }

    

    //============ Process Imcong data =================
    function onProcessTowns() {
        const nHeaders = 30;
        var filename = $("#csvFile").val();
        if ($("#csvFile").val() == "" ) {
            showToast('warning', 'tr', "Please select a csv file to upload", "File Missing");
            return;
        }
    
        // Use a regular expression to trim everything before final dot
        var extension = filename.replace(/^.*\./, '');
    
        // Iff there is no dot anywhere in filename, we would have extension == filename,
        // so we account for this possibility now
        if (extension == filename) {
            extension = '';
            showToast('warning', 'tr', "Please select a csv file to upload", "File Missing");
            return;
    
        } else {
            // if there is an extension, we convert to lower case
            // (N.B. this conversion will not effect the value of the extension
            // on the file upload.)
            extension = extension.toLowerCase();
    
            if (extension != 'csv') {
                showToast('info', 'tr', "Only comma-separated values (CSV) files are allowed", "File Format");
                return;
            }
        }
    
        // Get our CSV file from upload
        var file = document.getElementById('csvFile').files[0]
    
        // Instantiate a new FileReader
        var reader = new FileReader();
    
        // Read our file to an ArrayBuffer
        reader.readAsArrayBuffer(file);
    
        // Handler for onloadend event.  Triggered each time the reading operation is completed (success or failure) 
        reader.onloadend = function (evt) {
            // Get the Array Buffer
            var data = evt.target.result;
    
            // Grab our byte length
            var byteLength = data.byteLength;
    
            //console.log(evt);
            // Convert to conventional array, so we can iterate though it
            var ui8a = new Uint8Array(data, 0);
            
            // Used to store each character that makes up CSV header
            var headerString = '';
    
            // Iterate through each character in our Array
            for (var i = 0; i < byteLength; i++) {
                // Get the character for the current iteration
                var char = String.fromCharCode(ui8a[i]);
    
                // Check if the char is a new line
                if (char.match(/[^\r\n]+/g) !== null) {
    
                    // Not a new line so lets append it to our header string and keep processing
                    headerString += char;
                } else {
                    // We found a new line character, stop processing
                    break;
                }
            }
            //debugger;
            // Split our header string into an array
            let headerList = headerString.split(',');
            window.headers = headerString.split(',');
    
            //If incomg CSV file is deliminated by semi colons
            if (headerList.length == 1) {
                showToast('error', 'tr', "There seems to be something wrong with your CSV file, please review your file.", "CSV Error");
                return;
            }
     
            //  if (headerList.length > 30) {
            //      showToast('error', 'tf', "There are too many columns in your CSV file. Expected Coloumn Count : " + nHeaders + " , your coulumn counts : " + headerList.length + "", "CSV Error");
            //      return;
            //  }
            //  else if (headerList.length < 30) {
            //      showToast('error', 'tf',"There are less columns in your CSV file than expected. Expected Coloumn Count : " + nHeaders + " , your coulumn counts : " + headerList.length + "", "CSV Error");
            //      return;
            //  }
            // debugger;
            var formData = new FormData();
            formData.append('file', $('#csvFile')[0].files[0]);
            formData.append('updateID',appUserID);
            formData.append('process',"processTowns");
            //console.log(formData);
            $.ajax({
                type: 'post',
                url: 'app_data/service.php',
                beforeSend: function () {
                    BlockUI();
                },
                data: formData,
                success: function (data1) {
                    console.log(data1);
                    
                    // if (JSON.parse(data1)) {
                    //     let data = JSON.parse(data1);
                    //     console.log(data);
                    //     if(data[0].flag){
                    //         Swal.fire(data[0].title, data[0].msg, data[0].type);
                    //     }else {
                    //         Swal.fire(data[0].title, data[0].msg, data[0].type);
                    //     }
                    // }else{
                    //     Swal.fire("Upload error", "There were some errors processing the file", "error");
                    // }
                    
                },
                processData: false,
                contentType: false,
                error: OnError,
                complete: function () {
                    UnBlockUI();
                }
            });
        }
        
    }