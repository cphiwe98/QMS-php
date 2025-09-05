let cID,mUDI,nString,inEmail;
let DTParcels,DTProducts;
let DTClientDoc,inBioID;

$(document).ready(function(e) {
    let query = getParams(document.location.search);
    if(!query.pageID){
        inID = appUserID;
    }else {
        inID = query.pageID;
    }
    $(document).on("dblclick", "#tblClientPages tbody tr", function (event) { OnPagesRowDoubleClicked(event, this); });

    checkSession();    
    setupPage();
    
    $("#btnGetStatement").on("click touchstart", function (event) { event.preventDefault(); onGetStatement(); });
    $("#btnUpdateStatus").on("click touchstart", function (event) { event.preventDefault(); onUpdateInvoiceStatus(); });
    $("#btnUpdatePayment").on("click touchstart", function (event) { event.preventDefault(); onUpdateInvoicePayment(); });
    $("#btnGetManualInvoices").on("click touchstart", function (event) { event.preventDefault(); populateList(false); });
    $("#btnGetSystemInvoices").on("click touchstart", function (event) { event.preventDefault(); populateList(true); });
    $("#btnSaveStatement").on("click", function (e) { e.preventDefault(); onPDFsave('mdlStatementView'); });

});

//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
    let arrMemeberData = new Array();
    let isParcel = true;
    function setupPage(){
            tblAccounts();
            getCombo('vwbusinessall'
                ,'RID'
                ,'Name'
                ,'cbBizName'
                ,false
                ,'Business');

                onGetInvoices();
    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    function tblAccounts() {
        var arrCols = [
            { "sTitle": "Invoice#"},
            { "sTitle": "Client" },
            { "sTitle": "Created By" },
            { "sTitle": "Quotation#" },
            { "sTitle": "Total | Oustanding (R)" },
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
            window.location.assign("inv_preview.html?id="+nRID+"&type=2");
            //onClickViewClient(nRID);
        }
    }

    function onGetInvoices() {
        
        let data = {
            process: "getInvoices",
            invoiceID: 0,
            updateID: appUserID,
        };
        console.log(data)
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onSuccessonGetInvoices,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessonGetInvoices(data) {
        console.log(data);
        DTParcels.fnClearTable();
        if (data && data.length > 0) {
            arrMemeberData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];
                row.push(item.invRID);
                row.push(item.Name);
                row.push(item.strCreatedBy);
                row.push(item.RID);
                row.push("R "+item.TotalPrice);
                row.push(item.strInvDateCreated);           
                row.push(item.invStatus=="0" ? "Invoiced" : "Closed");    
                        
                if(row.length != 0)
                    arrData.push(row);
            }

            DTParcels.fnClearTable();
            if(arrData.length > 0)
                DTParcels.fnAddData(arrData);
        }
    }

    function onClickInvoice(bView,nID) {
        bView ? window.location.assign("inv_preview.html?id="+nID+"&type=2") : window.location.assign("invoice_new.html?id="+nID+"");;
    }

//================ Client Statement ===================================
    let curdateFrom,curdateTo;
    function onGetStatement() {
        curdateFrom = $("#dtDateFrom").val();
        curdateTo = $("#dtDateTo").val();
        let data = {
            process: "getStatement",
            nClientID: $("#cbBizName").val(),
            dtDateFrom: curdateFrom,
            dtDateTo:curdateTo ,
            updateID: appUserID,
        };
        console.log(data)
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onSuccessOnGetStatement,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessOnGetStatement(data) {
        console.log(data);
        if (data && data.length > 0) {
            let item = data[0][0];
            $(".lblCmpName").html(item.Name);
            $("#lblAddress").html(item.Address );
            $("#lblEmail").html(item.ContactNumber + ' | ' +item.Email);
            $("#mdlStatementView").modal('show');

            $(".lblDateFrom").html(curdateFrom);
            $(".lblDateTo").html(curdateTo);
            $("#tblStatmentlist").html("");
            for (let i = 0; i < data[0].length; i++) {
                const st = data[0][i];
                $("#tblStatmentlist").append(
                    getStementLine(st.DateCaptured,
                        st.ServiceType,
                        "Inv"+st.RID,
                        st.invTotal,
                        st.amtPaid,
                        st.Status)
                );
            }
        }
    }

    function getStementLine(sDate,sDesc,sRef,sDebit,sCredit,sBalance) {
        return '<tr>'+
        '<td>'+sDate+'</td>'+
        '<td>'+sDesc+'</td>'+
        '<td>'+sRef+'</td>'+
        '<td>R '+sDebit+'</td>'+
        '<td>R '+sCredit+'</td>'+
        ' <td>R '+sBalance+'</td>'+
        '<tr/>';
    }

