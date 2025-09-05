let inID;
let DTRoles;

$(document).ready(function(e) {
    checkSession(); 
    $(document).on("dblclick", "#tblRoles tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });
    $(document).on("dblclick", "#tblRolesPages tbody tr", function (event) { OnPagesRowDoubleClicked(event, this); });
    let query = getParams(document.location.search);
    inID = query.id;
       
    
    onPageSetup();

    $("#btnNewBiz").on("click touchstart", function (event) { event.preventDefault(); addBiz(); });
    
    $("#btnUploadDocument").on("click", function (e) { e.preventDefault(); onClickUploadDocument(); });
    $("#btnUpdateBiz").on("click", function (e) { e.preventDefault(); updateBiz(); });
    $("#btnConfirmDelete").on("click", function (e) { e.preventDefault(); onClickConfirmDelete(); });


    $(".isAdmin").addClass("active");
    $("#btnAddRole").on("click", function (e) { e.preventDefault(); addBizRole(); });
    

    $.validator.addMethod("verDropdown",
    function (value, element, arg) {
            return arg !== value;

        }, "* Required"
    );

    $("#frmNewBiz").validate({
        onkeyup: false,
        rules: {
            "txtBizName": { required: true },
            "txtAddress": { required: true }
        },
        messages: {
            "txtBizName": { required: " * Required" },
            "txtAddress": { required: " * Required" }

        }
    });


});

//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
let arrMemeberData = new Array();
   

    function setupDT(){
        tblRoles();
        tblDocumentMain();
        
        cbLookup(19,"cbRole",false,"Role");
    }

    function onPageSetup(){
        setupDT();
        getCombo("lkp_documents","RID","format","cbdocFormat",false,"Document Format");
        cbLookup(26,'cbDocType',false,'Type');
        loadBusiness();
    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }


    function OnContentsRowDoubleClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTRoles.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            window.location.assign("org_view.html?id="+nRID+"");
            //onClickViewClient(nRID);
        }
    }

    function loadBusiness() {
        let data = {
            process: "getAllBiz",
            updateID: appUserID,
            inID:inID
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onloadBusiness,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onloadBusiness(data) {
        console.log(data);
        let item = data[0];
        $("#txtBizName").val(item.Name);
        $("#txtCIPC").val(item.Cipc);
        $("#txtVAT").val(item.Vat);
        $("#txtAddress").val(item.Address);
        $("#txtNotes").val(item.Notes);
        getBizRoles();
    }


    //Save registration form
    function updateBiz() {
        var bDone = true;
        bDone = $("#frmNewBiz").valid();

        if (!bDone) {
            return;
        }
        const bizData = {
        process: "updateBiz",
            // Business details
            nRID: inID,
            strName: $("#txtBizName").val(),
            strCIPC: $("#txtCIPC").val(),
            strVAT: $("#txtVAT").val(),
            strAddress: $("#txtAddress").val(),
            strNotes: $("#txtNotes").val(),
            nUpdateID: appUserID,
        };
    
        //console.log(staffData);
    
        $.ajax({
        type: "POST",
        url: "app_data/service.php",
        data: $.param(bizData),
        dataType: "json",
        success: function (data) {
            //console.log(data);
        const { flag, title, msg, type } = data[0];
        if (flag) {
            Swal.fire(title, msg, type);
            loadBusiness();
        } else {
            showToast(type, "tr", msg, title);
            }
        },
        error: OnError,
        });
    }
  

//==================================================|
//--------------  Role management ------------------|
//==================================================|
    function tblRoles() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Role Desc" },
            { "sTitle": "Employed" },
            { "sTitle": "Date Created" },
            { "sTitle": "Added By" },
            { "sTitle": "Status" },
            { "sTitle": "Action" }
        ];
        DTRoles = $("#tblRoles").dataTable({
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

    function addBizRole(){
        if( $("#cbRole").val() == '0' ){
            showToast('warning','tr',"Please select position","Role info");
            return;
        }
        let data = {
            process: "addBizRole",
            nRole: $("#cbRole").val(),
            strComments: $("#txtRolesNotes").val(),
            nBizRID: inID,
            nUserID: 0,
            nUpdateID: appUserID
        };
        console.log(data);
        $.ajax({
            type:"POST",
            url:loginURL,
            //contentType:"application/json; charset=utf-7",
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                const { flag, title, msg, type } = data[0];
            if (flag) {
            Swal.fire(title, msg, type);
            $('#mdlRoles').modal('toggle');
            getBizRoles();
            } else {
            showToast(type, "tf", msg, title);
            }
            },
            error : OnError
        });
    }

    function getBizRoles(){
        let data = {
            process: "getBizRole",
            nBizID: inID,
        };
        console.log(data);
        $.ajax({
            type:"POST",
            url:loginURL,
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onGetBizRolesSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onGetBizRolesSuccess(data) {
    console.log(data)
    if (data && data.length > 0) {
        var arrData = new Array();
        var row;
        for (var i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];

            row.push(item.RID);
            row.push(item.Name);
            row.push(item.Employed);
            row.push(item.DateCreated);
            row.push(item.UserName);
            row.push(item.isActive == 1 ? '<span class="badge bg-label-success me-1"> Active </span>' : '<span class="badge bg-label-danger me-1">Disabled</span>');         
            row.push('<button type="button" class="btn btn-success btn-xs" style="margin-left:3px" onclick="viewAccount('+item.PeopleRID+')"><i class="fa fa-eye"></i> View  </button>');           
            if(row.length != 0)
                arrData.push(row);
        }

        DTRoles.fnClearTable();
        if(arrData.length > 0)
        DTRoles.fnAddData(arrData);
    }
    onClickGetDocuments();
}

//==================================================|
//------------  Documents management ---------------|
//==================================================|
    function tblDocumentMain() {
        let arrCols = [
            { "sTitle": "Doc ID",bVisible : false },
            { "sTitle": "Name" },
            { "sTitle": "Type" },
            { "sTitle": "Date Loaded" },
            { "sTitle": "Loaded By" },
            { "sTitle": "" }
        ];
        DTADocumentsMain = $("#tblDocuments").dataTable({
            dom: 'Bfrtip',
            buttons: [
                'pdf'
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

    function onClickGetDocuments() {

            loadSystemDoc();
        }

    function onClickUploadDocument() {
        // Validate required fields
        if ($("#cbdocFormat").val() == 0 || !$('#fileDocument')[0].files[0]) {
            showToast('warning', 'tr', "Please make sure all required fields are filled/Selected", "Incomplete Form");
            return;
        }

        // Build form data
        var formData = new FormData();
        formData.append('nRefID', inID);
        formData.append('strSubRef', 'Biz');
        formData.append('strReviewDate', $('#txtDocReview').val());
        formData.append('strModule', 'Org_view');
        formData.append('nAccess', $('#cbDocAccess').val() || 0); 
        formData.append('bDocAcknowledge', $('#cbDocAcknowledge').val() || 1);
        formData.append('nFormatID', $('#cbdocFormat').find(":selected").val());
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
                    loadSystemDoc();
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

    function loadSystemDoc() {
        let data = {
            "process": "getDocuments",
            refID: inID,
            mod: "Org_view",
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
    DTADocumentsMain.fnClearTable();
    if (arrDocuments && arrDocuments.length > 0) {
        $("#lblAttachments").html(arrDocuments.length);
        var arrData = new Array();
        var row;
        for (var i = 0; i < arrDocuments.length; i++) {
            row = new Array();

            var item = arrDocuments[i];
            row.push(item.RID);
            row.push('<a href="plugin/' + item.fileName +'"  target="_blank"> <img src="assets/img/icons/pdf.png" alt="' + item.format+'" />' + item.originalName +'</a>');
            row.push("Business");
            row.push(item.DateUploaded);
            row.push(item.UserName);
            row.push('<button onclick="onClickDeleteDoc('+item.RID+',\'' + item.fileName +'\',\'' + item.originalName +'\')" class="btn btn-danger btn-flat delete"><span class="fa fa-trash"></span> </button>');
            arrData.push(row);

            // $(".referrers").append('<option value="' + item.refID + '">' + drName + '</option>');
        }
        DTADocumentsMain.fnClearTable();
        DTADocumentsMain.fnAddData(arrData);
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
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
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