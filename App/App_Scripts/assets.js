let DTAssetMain,allocationID,AssetID,DTAllocationMain,DTADocumentsMain;
let docID = 0,bizID,isBiz = false;
$(document).ready(function(e) {
    checkSession();
    setupPage();
    $(document).on("dblclick", "#tblAssets tbody tr", function (event) { OnContentsRowClicked(event, this); });


    $("#btnNewAsset").on("click", function (e) { e.preventDefault(); addAsset(); });
    $("#btnStartSave").on("click", function (e) { e.preventDefault(); onClickAddAsset(); });


    //Update Allocation
    $("#btnAllocateAsset").on("click", function (e) { e.preventDefault(); AllocateAsset(); });
    //Get Allocation
    $("#tbAllocation").on("click", function (e) { e.preventDefault(); onClickGetAllocation(); });
     //Get Allocation
     $("#tDocuments").on("click", function (e) { e.preventDefault(); onClickGetDocuments(); });
    //Get Allocation
    $("#tbSysNotes").on("click", function (e) { e.preventDefault(); onClickGetNotes(); });
    //Get Documents
    $("#btnGetDocs").on("click", function (e) { e.preventDefault(); loadAssetDocs(); });
    //Get Documents
    $("#btnConfirmDelete").on("click", function (e) { e.preventDefault(); onClickConfirmDelete(); });

    
    //Add request notes
    $("#btnManageDoc").on("click", function (e) { e.preventDefault(); uploadAssetDocs(); });
    //Add review data
    $("#btnNewReview").on("click", function (e) { e.preventDefault(); saveReview(); });
    //Add Asset Note
    $("#btnAddNote").on("click", function (e) { e.preventDefault(); onClickAddNote(); });


});


//==================================================
//***************   General  **********************/
//==================================================

function cbDate(cbID){
    if(cbID == 1)
        $("#dateTo").hide();
    else
        $("#dateTo").show();
}

function enableForm(editable) {
    $("#ecbClient").prop("disabled", editable);
    $("#ecbRep").prop("disabled", editable);
    $("#ecbCompany").prop("disabled", editable);
    $("#ecbProduct").prop("disabled", editable);
    $("#etxtLumpsum").prop("disabled", editable);
    $("#etxtPremium").prop("disabled", editable);
    $("#etxtCommision").prop("disabled", editable);
    $("#etxtPayout").prop("disabled", editable);
    $("#etxtBizNotes").prop("disabled", editable);
    $("#fileStatus").toggle();
    console.log(editable);
    !editable ? $("#btnEditBiz").show(): $("#btnEditBiz").hide();

}

function setupPage() {
    tblAssetMain();
    tblAllocationsMain();
    tblAssetDocsMain();
    cbLookup(15,'Types',true,'Types');
    cbLookup(16,'Makes',true,'Make');
    cbLookup(17,'Model',true,'Model');
    cbLookup(18,'inStatus',true,'Status');

    
    loadAssets();

     //Document handling
    //  cbLookup(11,'docTypes',true,'Types');
}
//==================================================
//***************   Load Assets *******************/
//==================================================

let arrAssetData = new Array()
function loadAssets() {
    let data = {
        process: "getAllAssets",
        inID: 0,
        updateID: 0,
    
    };
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: onLoadAssetsSuccess,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onLoadAssetsSuccess(data) {
    console.log(data);
    if (data && data.length > 0) {
        arrAssetData = data;
        let arrData = new Array();
        let row;
        for (let i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];
            row.push(item.RID);
            row.push(item.SerialNum);
            row.push(item.TypeDesc);
            row.push(item.MakeDesc);
            row.push(item.ModelDesc);
            row.push(item.DateAquired);
            row.push(item.allocatedTo);
            row.push(item.StatusDesc);
            arrData.push(row);
        }
        DTAssetMain.fnClearTable();
        DTAssetMain.fnAddData(arrData);
    }
}

function tblAssetMain() {
    let arrCols = [
        { "sTitle": "AssetID","bVisible" : false },
        { "sTitle": "Serial #" },
        { "sTitle": "Type" },
        { "sTitle": "Make" },
        { "sTitle": "Model" },
        { "sTitle": "Date Aquired" },
        { "sTitle": "Allocated To" },
        { "sTitle": "Status" }
    ];
    DTAssetMain = $("#tblAssets").dataTable({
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

//============== View Assets ======================/

function OnContentsRowClicked(event, objTR) {
    $(event.target).parent().parent().find("td").removeClass('selected');
    $(event.target).parent().find("td").addClass('selected');
    var rowData = DTAssetMain.fnGetData(objTR);
    //console.log(rowData);
    if (rowData && rowData.length > 0) {
        var nRID = rowData[0];
        viewAsset(nRID);
    }
}


function viewAsset(inID) {
    setID(inID);
    //console.log(arrAssetData);
    for (let i = 0; i < arrAssetData.length; i++) {
        if(arrAssetData[i].RID == inID){
            $("#cbType").val(arrAssetData[i].TypeID).change();
            $("#cbMakes").val(arrAssetData[i].MakeID).change();
             $("#txtSeriaNumber").val(arrAssetData[i].SerialNum);
             $("#cbModel").val(arrAssetData[i].ModelID).change();
             $("#txtDateAquired").val(arrAssetData[i].DateAquired);
             $("#txtPurchasePrice").val(arrAssetData[i].PurchasePrice);
             $("#cbRental").val(arrAssetData[i].Lease).change();
             $("#txtLeaseEnd").val(arrAssetData[i].LeaseEnd);
             $("#txtDescription").val(arrAssetData[i].Description);
             $("#txtComments").val(arrAssetData[i].Comments);

            //viewDocs();
        }
    }
     $("#mdlAsset").modal('show','static');
    $("#mdlAsset").modal({'data-bs-backdrop': "static"});
}

function setID(inID) {
    AssetID = inID;
}

function resetForm() {
    $("#cbHelpers").val('0').change();
    $("#txtRate").val("") ; $("#txtAllocationeNotes").val("");
    $("#requestToDate").val(""); $("#requestDate").val( ""); $("#cbServiceInt").val('0').change() ;

}

//==================================================
//***************   Allocation *********************/
//==================================================

function onClickAddNote(){
    addNote("txtNoteComments",AssetNote,AssetID);
    onClickGetNotes();
    
}

let arrDocs = new Array();

function onClickGetNotes() {
    viewNotes(AssetID,AssetNote,"lblSystemNotes");
}

//==================================================
//************ Manage Asset *********************/
//==================================================

function onClickAddAsset() {
    AssetID = 0;
    $('#frmAsset').trigger("reset");
    $("#mdlAsset").modal('show',backdrop= 'static');
}

function addAsset(){

    if ($("#cbType").val() == "0" || $("#cbMakes").val() == "0" || $("#txtSeriaNumber").val() == "" || $("#cbModel").val() == "0"
    || $("#txtDateAquired").val() == "" || $("#txtPurchasePrice").val() == "") {
        showToast('warning', 'tr', "Please ensure that all fields are complete", "in-Complete Form ");
        return;
    }
    let data = {
             process: "upsertAsset",
             nID: AssetID,
             nType: $("#cbType option:selected").val(),
             nMake: $("#cbMakes option:selected").val(),
             strSerialNum: $("#txtSeriaNumber").val(),
             nModel: $("#cbModel option:selected").val(),
             dDateAquired: $("#txtDateAquired").val(),
             fPurchasePrice: $("#txtPurchasePrice").val(),
             bLease: $("#cbRental").val(),
             dLeaseEnd: $("#cbRental").val() == 1 ? $("#txtLeaseEnd").val() : '0000-00-00',
             strDescription: $("#txtDescription").val(),
             strComments: $("#txtComments").val(),
             nStatus: AssetInStock,
             nUpdatedBy: appUserID
         };
    console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            console.log(data)
            const { flag, title, msg, type } = data[0];
            if (flag) {
            Swal.fire(title, msg, type);
            $("#mdlAsset").modal('hide',backdrop= 'static');
            loadAssets();
            } else {
            showToast(type, "tr", msg, title);
            }
        },
        error : OnError
    });
}


//==================================================
//***************   Allocation *********************/
//==================================================

function tblAllocationsMain() {
    let arrCols = [
        { "sTitle": "Allocation ID",bVisible : false },
        { "sTitle": "Name" },
        { "sTitle": "Date Allocated" },
        { "sTitle": "Allocated By" },
        { "sTitle": "Current Allocation" }
    ];
    DTAllocationMain = $("#tblAllocations").dataTable({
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

function onClickGetAllocation() {
    console.log("in allocation");
    getCombo("vwpeople","PeopleRID","UserName","cbStaff",false," staff");
    getAllocation();
}

function getAllocation() {
    let data = {
        process: "getAssetAllocation",
        AssetID: AssetID,
        isFIN: 1,
        updateID: appUserID
    };
    console.log(data);
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: setAllocation,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });

}

function setAllocation(data) {
    //console.log(data);
    if (data && data.length > 0) {
        let arrData = new Array();
        let row;
        for (let i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];
            row.push(item.RID);
            row.push(item.AllocatedToDesc);
            row.push(item.DateAllocated);
            row.push(item.AllocatedBy);
            row.push(item.isActive == 1 ? '<div class="alert alert-success" role="alert">Current Allocation</div>' : '<div class="alert alert-info" role="alert">Past Allocation</div>');
            arrData.push(row);
        }
        DTAllocationMain.fnClearTable();
        DTAllocationMain.fnAddData(arrData);
    }
}

function AllocateAsset(){

    if ($("#cbMembers").val() == "0" || $("#txtAllocationNotes").val() == "" ) {
        showToast('warning', 'tr', "Please ensure that all fields are complete", "in-Complete Form ");
        return;
    }
    let data = {
             process: "allocateAsset",
             AssetID: AssetID,
             AllocatedID: $("#cbStaff").val(),
             Comments: $("#txtAllocationNotes").val(),
             updateID: appUserID
         };
    //console.log(data);
    $.ajax({
        type:"POST",
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: function (data1) {
            let data = data1[0];
            if(isBoolen(data.flag)){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );

                //getAllocation();
                $(".isAllocation").modal('hide');
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}

//==================================================
//************ Asset Documents ********************/
//==================================================

function tblAssetDocsMain() {
    let arrCols = [
        { "sTitle": "Doc ID",bVisible : false },
        { "sTitle": "Name" },
        { "sTitle": "Date Loaded" },
        { "sTitle": "Loaded By" },
        { "sTitle": "Type" },
        { "sTitle": "" }
    ];
    DTADocumentsMain = $("#tblAssetDocs").dataTable({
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
    getCombo("lkp_documents","RID","format","cbdocFormat",false,"Document Format");
    
    loadAssetDocs();
}

function uploadAssetDocs() {

    if ($("#cbdocFormat").val() == 0 ) {
        showToast('warning', 'tr', "Please make sure all required fields are filled/Selected", "In-Complete Form");
        return;
    }

    var formData = new FormData();

    formData.append('docID', docID);
    formData.append('refID', AssetID);
    formData.append('file', $('#fileDocument')[0].files[0]);
    formData.append('formatID', $('#cbdocFormat').find(":selected").val());
    formData.append('Description', $('#txtDocSummary').val());
    formData.append('updateID', appUserID);
    formData.append('mod',"asset");
    formData.append('process',"uploadSysDoc");
    //console.log(formData);
    $.ajax({
        type: 'post',
        url: 'app_data/service.php',
        beforeSend: function () {
            BlockUI();
        },
        data: formData,
        success: function (data1) {
            let data = JSON.parse(data1);
            console.log(data)
            if(data[0].flag){
                Swal.fire(
                    ''+data[0].title+'',
                    ''+data[0].msg+'',
                    ''+data[0].type+''
                );

                $('#mdlDocuments').modal('toggle');
                loadAssetDocs();
            }else {
                showToast(data[0].type,'tr',data[0].msg,data[0].title);
            }
        },
        processData: false,
        contentType: false,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });


}

function loadAssetDocs() {
    let data = {
        "process": "getDocuments",
        refID: AssetID,
        mod: "asset",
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
        success: setAssetDocs,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function setAssetDocs(arrDocuments) {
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
            row.push('<a href="plugin/' + item.originalName +'"  target="_blank"> <img src="../images/pdf.png" alt="' + item.format+'" />' + item.fileName +'</a>');
            row.push(item.DateUploaded);
            row.push(item.UserName);
            row.push(item.format);
            row.push('<button onclick="onClickDeleteDoc('+item.RID+',\'' + item.originalName +'\',\'' + item.fileName +'\')" class="btn btn-danger btn-flat delete"><span class="fa fa-trash"></span> </button>');
            arrData.push(row);

            // $(".referrers").append('<option value="' + item.refID + '">' + drName + '</option>');
        }
        DTADocumentsMain.fnClearTable();
        DTADocumentsMain.fnAddData(arrData);
    }
}

function viewDocuments(inID) {
    $("#editDocuments").modal({
        backdrop: 'static',
        keyboard: false
    });
    for (let i = 0; i < arrDocuments.length; i++) {
        if (inID == arrDocuments[i].docID) {
            docID = inID;
            let item = arrDocuments[i];

            $('#lblDocDate').html(item.date_created);

            $('#ecbDocType').val(item.typeID).change();
            $('#ecbDocVisit').val(item.visit).change();
            $('#ecbDocuType').val(item.formatID).change();

            $("#etxtDocSummary").val(item.summary);
        }
    }

}

let nDoc,strFileName;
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
                loadAssetDocs()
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