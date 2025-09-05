let nID;
let DTBusiness;

$(document).ready(function(e) {
    $(document).on("dblclick", "#tblBusiness tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });
    $(document).on("dblclick", "#tblBusinessPages tbody tr", function (event) { OnPagesRowDoubleClicked(event, this); });

    checkSession();    
    setupDT();
    setupCombo();

    $("#btnNewBiz").on("click touchstart", function (event) { event.preventDefault(); addBiz(); });

    $(".isAdmin").addClass("active");
    $("#btnAddBiz").on("click", function (e) { e.preventDefault(); onNewBizSave(); });
    $("#btnUpdatePageURL").on("click", function (e) { e.preventDefault(); onClickUpdatePageURL(); });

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
        tblBusiness();
        cbLookup(6,"cbRole",false,"Role");
    }

    function setupCombo(){
        loadBusiness();
    }

    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    function tblBusiness() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Name" },
            { "sTitle": "VAT#" },
            { "sTitle": "Date Created" },
            { "sTitle": "Added By" },
            { "sTitle": "Status" }
        ];
        DTBusiness = $("#tblBusiness").dataTable({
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
        var rowData = DTBusiness.fnGetData(objTR);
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
            success: onloadBusiness,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onloadBusiness(data) {
        console.log(data);
        if (data && data.length > 0) {
            arrMemeberData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.Name);
                row.push(item.Vat);
                row.push(item.DateCreated);
                row.push(item.strUpdatedBy);           
                row.push(item.isActive == 1 ? '<label class="alert-success"> Active</label>' : '<span class="alert-danger">Disabled</span>');
                // row.push('<button type="button" class="btn btn-success btn-xs" style="margin-left:3px" onclick="viewAccount('+item.PeopleRID+')"><i class="fa fa-eye"></i> View  </button>');           
                if(row.length != 0)
                    arrData.push(row);
            }

            DTBusiness.fnClearTable();
            if(arrData.length > 0)
                DTBusiness.fnAddData(arrData);
        }
    }

    //Save registration form

    function onNewBizSave() {
        nID = 0;
        $("#frmNewBiz")[0].reset();
        contactID = 0;
        $("#mdlAddBiz").modal('show');
    }
    function addBiz() {
        var bDone = true;
        bDone = $("#frmNewBiz").valid();

        if (!bDone) {
            return;
        }
            const bizData = {
            process: "updateBiz",
            // Business details
            nRID: nID,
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
            $('#mdlAddBiz').modal('toggle'); 
            $('#frmNewBiz').trigger("reset");
            loadBusiness();
            } else {
            showToast(type, "tr", msg, title);
            $('#mdlAddBiz').modal('toggle'); 
            }
        },
        error: OnError,
        });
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

