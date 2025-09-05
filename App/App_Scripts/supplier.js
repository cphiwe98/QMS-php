let DTSupplierMain,
allocationID,
SupplierID,
DTExpenses,
DTADocumentsMain;
let docID = 0,nExpID = null,isBiz = false;
$(document).ready(function(e) {
    checkSession();
    setupPage();
    $(document).on("click", "#tblSupplier tbody tr", function (event) { OnContentsRowClicked(event, this); });
    $(document).on("dblclick", "#tblExpenses tbody tr", function (event) { OnContentsRowDblClicked(event, this); });

   
    $("#btnSaveSupplier").on("click", function (e) { e.preventDefault(); onUpdateSupplier(); });
    $("#btnNewSupplier").on("click", function (e) { e.preventDefault(); onClickAddSupplier(); });
    $("#btnNewExpense").on("click", function (e) { e.preventDefault(); onNewExpense(); });
    $("#btnSaveExpense").on("click", function (e) { e.preventDefault(); onUpdateExpense(); });
    
    
    //Add request notes
    $("#btnManageDoc").on("click", function (e) { e.preventDefault(); uploadExpenseDoc(); });
    //Add review data
    $("#btnNewReview").on("click", function (e) { e.preventDefault(); saveReview(); });
    //Add Asset Note
    $("#btnAddNote").on("click", function (e) { e.preventDefault(); onClickAddNote(); });

    $("#cbProvince").on("change", function (e) { 
        e.preventDefault(); 
        getComboID("lkp_cities"
        ,"RID"
        ,"City"
        ,"cbCity"
        ,"ProvinceID",this.value
        ,false
        ," City");
    });

    $("#txtInvAmt").on("change", function (e) { 
        e.preventDefault(); 
        $("#txtTaxAmt").val(onCalcTax(this.value));
    });

    $("#frmExpense").validate({
        onkeyup: false,
        rules: {
            "txtInvNum": { required: true },
            "cbExpenseCode": { required: true },
            "txtInvAmt": { required: true,number: true },
            "txtInvDate": { required: true },
            "txtInvDueDate": { required: true }
        },
        messages: {
            "txtInvNum": { required: " * Required" },
            "cbExpenseCode": { required: " * Required" },
            "txtInvAmt": { 
                required: " * Required",
                number: " * Please enter a valid (R) amount" 
            },
            "txtInvDate": { required: " * Required" },
            "txtInvDueDate": { required: " * Required" }

        }
    });

});


//==================================================
//***************   General  **********************/
//==================================================


function setupPage() {
    tblSupplierMain();
    tblExpenses();
    tblEpenseDocsMain();
    cbLookup(25,'Expense',true,'Code');
    cbLookup(24,'Types',true,'Type');
    cbLookup(1,'Proince',true,'Proince');
    getCombo('vwpeople','PeopleRID','UserName','cbStaff',false,'Staff');

    loadSupplier();

     //Document handling
     cbLookup(26,'docTypes',true,'Types');
}
//====================Mange Supplier==============================
//***************   Load Assets *******************/
//==================================================

    let arrSupplier = new Array()

    function onClickAddSupplier() {
        SupplierID = 0;
        $('#frmSupplier').trigger("reset");
        $(".tbLink").addClass("hidden");
        $("#mdlSupplier").modal('show',backdrop= 'static');
    }

    function onUpdateSupplier(){

        // if ($("#cbType").val() == "0" || $("#cbMakes").val() == "0" || $("#txtSeriaNumber").val() == "" || $("#cbModel").val() == "0"
        // || $("#txtDateAquired").val() == "" || $("#txtPurchasePrice").val() == "") {
        //     showToast('warning', 'tr', "Please ensure that all fields are complete", "in-Complete Form ");
        //     return;
        // }
        let data = {
                process: "updateSupplier",
                SupplierID: SupplierID,
                cbType: $("#cbType").val(),
                txtSupplierName: $("#txtSupplierName").val(),
                txtSupAccNum: $("#txtSupAccNum").val(),
                txtContactName: $("#txtContactName").val(),
                txtContactNumber: $("#txtContactNumber").val(),
                txtContactEmail: $("#txtContactEmail").val(),
                txtAddress: $("#txtAddress").val(),
                cbProvince: $("#cbProvince").val(),
                cbCity: $("#cbCity").val(),
                txtNotes: $("#txtNotes").val(),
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
                $("#mdlSupplier").modal('hide',backdrop= 'static');
                loadSupplier();
                } else {
                showToast(type, "tr", msg, title);
                }
            },
            error : OnError
        });
    }

    function loadSupplier() {
        let data = {
            process: "getSupplier",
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
            success: onLoadSupplierSuccess,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onLoadSupplierSuccess(data) {
        //console.log(data);
        if (data && data.length > 0) {
            arrSupplier = data;
            let arrData = new Array();
            let row;
            for (let i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];
                row.push(item.RID);
                row.push(item.Name);
                row.push(item.AccNum);
                row.push(item.ContactName);
                row.push(item.ContactNum+' | '+item.Email);
                row.push(item.strDateCreated);
                row.push(item.isActive == 1 ? 'Active' : 'Disabled');
                arrData.push(row);
            }
            DTSupplierMain.fnClearTable();
            DTSupplierMain.fnAddData(arrData);
        }
    }

    function tblSupplierMain() {
        let arrCols = [
            { "sTitle": "RID","bVisible" : false },
            { "sTitle": "Name" },
            { "sTitle": "Acc#" },
            { "sTitle": "Contact Person" },
            { "sTitle": "Contact Details" },
            { "sTitle": "Date Added" },
            { "sTitle": "Status" }
        ];
        DTSupplierMain = $("#tblSupplier").dataTable({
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
        var rowData = DTSupplierMain.fnGetData(objTR);
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            viewSupplier(nRID);
        }
    }

    function viewSupplier(inID) {
        setID(inID);
        $(".tbLink").removeClass("hidden");
        for (let i = 0; i < arrSupplier.length; i++) {
            if(arrSupplier[i].RID == inID){
                $("#cbType").val(arrSupplier[i].Type).change();
                $("#txtSupplierName").val(arrSupplier[i].Name);
                $("#txtSupAccNum").val(arrSupplier[i].AccNum);
                $("#txtContactName").val(arrSupplier[i].ContactName);
                $("#txtContactNumber").val(arrSupplier[i].ContactNum);
                $("#txtContactEmail").val(arrSupplier[i].Email);
                $("#txtAddress").val(arrSupplier[i].Address);
                $("#cbProvince").val(arrSupplier[i].ProvinceID).change();
                $("#cbCity").val(arrSupplier[i].CityID).change();
                $("#txtNotes").val(arrSupplier[i].Notes);

                //viewDocs();
            }
        }
        getExpenses();
        $("#mdlSupplier").modal('show','static');
        $("#mdlSupplier").modal({'data-bs-backdrop': "static"});
    }

    function setID(inID) {
        SupplierID = inID;
    }


//==================================================
//***************   Notes *********************/
//==================================================

    function onClickAddNote(){
        addNote("txtNoteComments",ExpenseNote,SupplierID);
        onClickGetNotes();
        
    }

    let arrDocs = new Array();

    function onClickGetNotes() {
        viewNotes(SupplierID,ExpenseNote,"lblExpenseNotes");
    }

//==================================================
//************ Manage Expenses *********************/
//==================================================


    let arrExpense = new Array();

    function tblExpenses() {
        let arrCols = [
            { "sTitle": "RID",bVisible : false },
            { "sTitle": "Inv#" },
            { "sTitle": "Amount" },
            { "sTitle": "Expense Code" },
            { "sTitle": "Date Captured" },
            { "sTitle": "Credit Note" }
        ];
        DTExpenses = $("#tblExpenses").dataTable({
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
    }

    function getExpenses() {
        let data = {
            process: "getExpense",
            inID: SupplierID,
            updateID: appUserID
        };
        //console.log(data);
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:loginURL,
            dataType: "json",
            data: $.param(data),
            success: onGetExpensesSuccess,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });

    }

    function onGetExpensesSuccess(data) {
        console.log(data);
        arrExpense = data;
        if (data && data.length > 0) {
            let arrData = new Array();
            let row;
            for (let i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];
                row.push(item.RID);
                row.push(item.InvNum);
                row.push(item.Amount);
                row.push(item.strExpenseID);
                row.push(item.strDateCaptured);
                row.push('<button class="btn btn-secondary btn-block"><i class="fa fa-plus"></i> Add </button>');
                arrData.push(row);
            }
            DTExpenses.fnClearTable();
            DTExpenses.fnAddData(arrData);
        }
        loadExpenseDocs();
    }

    function onNewExpense() {
        nExpID = 0;
        $('#frmExpense').trigger("reset");
        $("#mdlExpense").modal('show');
    }

    function onUpdateExpense(){
        var bDone = true;
        bDone = $("#frmExpense").valid();
        if (!bDone) {
            showToast('warning', 'tr', "Please ensure that all fields are complete", "in-Complete Form ");
            return;
        }
        let data = {
                process: "updateExpense",
                ExpID: nExpID,
                SupID: SupplierID,
                txtInvNum: $("#txtInvNum").val(),
                cbExpenseCode: $("#cbExpenseCode").val(),
                txtInvAmt: $("#txtInvAmt").val(),
                txtDiscountAmt: $("#txtDiscountAmt").val(),
                txtInvDate: $("#txtInvDate").val(),
                txtInvDueDate: $("#txtInvDueDate").val(),
                cbStaff: $("#cbStaff").val(),
                txtExpenseNotes: $("#txtExpenseNotes").val(),
                updateID: appUserID
            };
        console.log(data);
        $.ajax({
            type:"POST",
            url:loginURL,
            dataType: "json",
            data: $.param(data),
            success: function (data1) {
                let data = data1[0];
                console.log(data);
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );

                    //getAllocation();
                    $(".isSupplier").modal('hide');
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }

    function OnContentsRowDblClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTExpenses.fnGetData(objTR);
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            viewExpense(nRID);
        }
    }

    function viewExpense(inID) {
        nExpID = inID;
        console.log(inID)
        for (let i = 0; i < arrExpense.length; i++) {
            if(arrExpense[i].RID == inID){
                $("#txtInvNum").val(arrExpense[i].InvNum);
                $("#cbExpenseCode").val(arrExpense[i].ExpenceID).change();
                $("#txtInvAmt").val(arrExpense[i].Amount);
                $("#txtDiscountAmt").val(arrExpense[i].DiscountAmt);
                $("#txtTaxAmt").val(onCalcTax(arrExpense[i].Amount));
                $("#txtInvDate").val(arrExpense[i].InvDate);
                $("#txtInvDueDate").val(arrExpense[i].InvDueDate);
                $("#cbStaff").val(arrExpense[i].EmpID).change();
                $("#txtExpenseNotes").val(arrExpense[i].Notes);

                $("#mdlExpense").modal('show','static');
                $("#mdlExpense").modal({'data-bs-backdrop': "static"});
            }
        }
        
    }

    function onCalcTax(Amnt) {

        return addDecimals(parseFloat(Amnt) + parseFloat(Amnt * 0.15));
    }
//==================================================
//************ Asset Documents ********************/
//==================================================

    function tblEpenseDocsMain() {
        let arrCols = [
            { "sTitle": "Doc ID",bVisible : false },
            { "sTitle": "Name" },
            { "sTitle": "Date Loaded" },
            { "sTitle": "Loaded By" },
            { "sTitle": "Type" },
            { "sTitle": "" }
        ];
        DTADocumentsMain = $("#tblInvoiceDocs").dataTable({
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
        
        loadExpenseDocs();
    }

    function uploadExpenseDoc() {

        if ($("#cbdocFormat").val() == 0 ) {
            showToast('warning', 'tr', "Please make sure all required fields are filled/Selected", "In-Complete Form");
            return;
        }

        var formData = new FormData();

        formData.append('docID', docID);
        formData.append('refID', SupplierID);
        formData.append('file', $('#fileDocument')[0].files[0]);
        formData.append('formatID', $('#cbdocFormat').find(":selected").val());
        formData.append('Description', $('#txtDocSummary').val());
        formData.append('updateID', appUserID);
        formData.append('mod',"expense");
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
                    loadExpenseDocs();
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

    function loadExpenseDocs() {
        let data = {
            "process": "getDocuments",
            refID: SupplierID,
            mod: "expense",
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
        //console.log(arrDocuments);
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
        onClickGetNotes();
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
                    loadExpenseDocs()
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