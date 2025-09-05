let inID = 0,nID = 0;
var DTSysAccess,DTAsset,DTSubRoles;
$(document).ready(function(e) {
    checkSession();
    let query = getParams(document.location.search);
    if(!query.id){
        inID = appUserID;
    }else {
        inID = query.id;
    }

    SetupProfile();
    // //Update Personal Info
    $(document).on("dblclick", "#tblSystemAccess tbody tr", function (event) { OnAccessRowClicked(event, this); });
    $("#btnUpdateStaff").on("click", function (e) { e.preventDefault(); updateStaff(); });
    $("#btnAddRole").on("click", function (e) { e.preventDefault(); addRole(); });
    $("#btnDelRole").on("click", function (e) { e.preventDefault(); confirmDel(); });

    $("#cbAccess").on("change", function (e) { 
        e.preventDefault(); 
        getComboID("vwmoduleaccess"
            ,"SubModule"
            ,"strSubModule"
            ,"cbSubAccess"
            ,"Module",this.value
            ,false
            ," Access");
    });

    $("#chkIsAdmin").on("change", function (e) { 
        e.preventDefault(); 
        if($('#chkIsAdmin').prop('checked')){
            $("#divAccess").addClass("hidden");
        }else
        {
            $("#divAccess").removeClass("hidden");
        }
    });

    // //Upload pic
    $("#upload").on("change", function (e) { e.preventDefault(); showPreview(this); });

});


    function SetupProfile() {
        tblSystemAccess();
        tblMyAssets();
        cbLookup(19,"cbRole",false,"Job Title");
        cbLookup(4,"cbRace",false,"Race");
        cbLookup(1,"cbProvince",false,"Province");
        getCombo("sys_business","RID","Name","cbInstitution",false," Business");
        getCombo("vwsys_biz_role","RoleID","Name","cbHRRole",false," Role");
        cbLookup(30 ,"cbAccess",false,"Module");
        cbLookup(7 ,"cbPaymentMethod",false,"Payment Method");
        cbLookup(5 ,"cbBank",false,"Bank");
        //cbLookup(6 ,"cbAccess",false,"Module");
        getCombo('sys_business','RID','Name','cbSystem',false,'System');
        getCombo('vwpeople','PeopleRID','UserName','cbStaff',false,'Staff');
        LoadStaff();
    }

    


////////////////////////////////////////////////////////
//--------------- Profile Picture  --------------------/
////////////////////////////////////////////////////////

    function showPreview(objFileInput) {
        if (objFileInput.files[0]) {
            var fileReader = new FileReader();
            fileReader.onload = function (e) {
                $("#targetLayer").html('<img src="'+e.target.result+'" height="100" width="100" class="upload-preview" />');
                $("#targetLayer").css('opacity','0.7');
                $(".icon-choose-image").css('opacity','0.5');
            };
            fileReader.readAsDataURL(objFileInput.files[0]);
        }
    }

    function uploadPic(){
        let data = new FormData();
        data.append('file',$('#profileImage')[0].files[0]);
        data.append('process',"uploadPic");
        data.append('helperID',inID);
        data.append('updateID',appUserID);
        console.log(data);
        $.ajax({
            url: "php/admin.php",
            type: "POST",
            data:  data,
            beforeSend: function(){  BlockUI();},
            contentType: false,
            processData:false,
            success: function(data)
            {
                console.log(data);
                showToast("warning",'tr',data.msg,data.title);
            },
            complete: function () {
                UnBlockUI();
            },
            error: OnError
        });
    }

    ////////////////////////////////////////////////////////
    //--------------- Profile  --------------------/
    ////////////////////////////////////////////////////////


    let arrClient = new Array();
    let Client;
    function LoadStaff() {
        let data = {
            process: "getAllStaff",
            inID : inID,
            updateID : appUserID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success:  onSuccessLoadClient,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessLoadClient(data) {
        Client = data[0];
        //console.log(Client);
        if(Client){
            

            if(Client.profile == 0){
                $("#targetLayer").html('<img alt="Profile Picture" src="assets/img/'+Client.profile+'" class="upload-preview" />');
            }

            //Bio Data
            $(".lblStaffName").html(Client.FirstName+' '+Client.LastName);
            $("#lblLastLogon").html(Client.LastLogin);
            $("#txtFirstname").val(Client.FirstName);
            $("#txtSurname").val(Client.LastName);
            $("#cbGender").val(Client.Gender).change();
            $("#cbRace").val(Client.Race).change();
            $("#cbHRRole").val(Client.JobTitleRID).change();
            $("#cbStaff").val(Client.ManagerRID).change();
            $("#cbInstitution").val(Client.InstutionRID).change();
            $("#txtPID").val(Client.PID);
            $("#txtContact").val(Client.Contact);
            $("#txtEmail").val(Client.Email);
            $("#txtAddress").val(Client.Address);
            $("#cbProvince").val(Client.ProvinceID);
            $("#txtNotes").val(Client.Notes);
            //loadTokens();
        }
        getRoles();
    }


////////////////////////////////////////////////////////
//--------------- Updates Profile  --------------------/
////////////////////////////////////////////////////////
    function updateStaff() {
        var bDone = true;
        bDone = $("#frmNewEmployee").valid();

        if (!bDone) {
            //showToast('warning', 'tr', "Please complete all required fields on this page", "In-Complete Form");
            return;
        }
            const staffData = {
            process: "registerStaff",
            // Business details
            strFirstname: $("#txtFirstname").val(),
            strSurname: $("#txtSurname").val(),
            nGender: $("#cbGender").val(),
            nRace: $("#cbRace").val(),
            nInstitution: $("#cbInstitution").val(),
            nRole: $("#cbHRRole").val(),
            nManager : $("#cbStaff").val(),
            strPID: $("#txtPID").val(),
            strContact: $("#txtContact").val(),
            strEmail: $("#txtEmail").val(),
            nProvince: $("#cbProvince").val(),
            strAddress: $("#txtAddress").val(),
            strNotes: $("#txtNotes").val(),
            nClientID: inID,
            nUpdateBy: appUserID,
            };
        
            console.log(staffData);
        
            $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(staffData),
            dataType: "json",
            success: function (data) {
                //console.log(data);
                const { flag, title, msg, type } = data[0];
                if (flag) {
                Swal.fire(title, msg, type);
                $('#mdlEmployee').modal('toggle'); 
                $('#frmNewEmployee').trigger("reset");
                loadStaff();
                } else {
                showToast(type, "tr", msg, title);
                $('#mdlEmployee').modal('toggle'); 
                }
            },
            error: OnError,
        });
    }

////////////////////////////////////////////////////////
//--------------- Clients Notes   --------------------/
////////////////////////////////////////////////////////

    function addNote(){
        if( $("#txtComments").val() == '' ){
            showToast('warning','tr',"Please enter some notes first","Missing Notes");
            return;
        }
        let data = {
            "process": "addClientNote",
            "comments": $("#txtComments").val(),
            "clientID": cID,
            "updateID": appUserID
        };
        //console.log(data);
        $.ajax({
            type:"POST",
            url:"php/admin.php",
            //contentType:"application/json; charset=utf-7",
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                showToast(data.type,'tr',data.msg,data.title);
                viewNotes();
                $("#txtComments").val('');
            },
            error : OnError
        });
    }

    function viewNotes(){
        let data = {
            "process": "viewClientNotes",
            "clientID": cID,
        };
        console.log(data);
        $.ajax({
            type:"POST",
            url:"php/admin.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                console.log(data);
                arrAllocations = data.requests;
                $("#inTimeline").html('');
                for (let i = 0; i < data.notes.length; i++) {
                    $("#inTimeline").append(noteItem(data.notes[i].username,data.notes[i].date_created,data.notes[i].comments));

                }
                $('#tblHelper > tbody').empty();
                for (let i = 0; i <  data.requests.length; i++) {
                    let item =  data.requests[i]
                    $('#tblHelper > tbody:last-child').append(helperRow(item.bisID,item.company,item.product,item.date_enrolled,item.status,item.createdBy));
                }
            },
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function noteItem(nTitle,nDate,nMessage) {
        return  '<li>' +
            '<a href="#">'+nTitle+'</a>' +
            '<a href="#" class="float-right">'+nDate+'</a>' +
            '<p>'+nMessage+'</p>' +
            '</li>';
    }

////////////////////////////////////////////////////////
//--------------- System Roles   --------------------/
////////////////////////////////////////////////////////

    var arrAccess = new Array();
    function tblSystemAccess() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "System" },
            { "sTitle": "Module" },
            { "sTitle": "Access" },
            { "sTitle": "Status" },
            { "sTitle": "" }
        ];
        DTSysAccess = $("#tblSystemAccess").dataTable({
            "autoWidth": false,
            "iDisplayLength": 15,
            "bLengthChange": false,
            "bPaginate": false,
            "bInfo": false,
            "searching": false,
            "aaData": new Array(),
            "aoColumns": arrCols,
            "aaSorting": [[1, "asc"]]
        });
    }

    function OnAccessRowClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTSysAccess.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            //
            viewUserAccess(nRID);
        }
    }

    function addRole(){
        let nModule = $("#cbAccess").val(),nSubAccess = $("#cbSubAccess").val();

        console.log($('#chkIsAdmin').prop('checked'))
        if($('#chkIsAdmin').prop('checked')){
            nModule = -1;
            nSubAccess = -1;
        }else
        {
            if( $("#cbSystem").val() == '0' || $("#cbAccess").val() == '0' ){
                showToast('warning','tr',"Please select data","Role info");
                return;
            }
        }
        
        let data = {
            process: "addRole",
            nSystem: $("#cbSystem").val(),
            nAccess: nModule,
            nSubAccess: nSubAccess,
            nIsAdmin: $('#chkIsAdmin').prop('checked') ? 1 : 0,
            nIsActive: $('#chkAccessActive').prop('checked') ? 1 : 0,
            nUserID: inID,
            nUpdateID: appUserID
        };
        //console.log(data);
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
            $('#mdlRole').modal('toggle'); 
            LoadStaff();
            } else {
            showToast(type, "tf", msg, title);
            }
            },
            error : OnError
        });
    }

    function getRoles(){
        let data = {
            process: "getRole",
            nUserID: inID,
        };
        //console.log(data);
        $.ajax({
            type:"POST",
            url:loginURL,
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onGetRolesSuccess,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onGetRolesSuccess(data) {
        arrAccess = data;
        console.log(data);
        DTSysAccess.fnClearTable();
        if (data && data.length > 0) {
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];

                row.push(item.RID);
                row.push(item.Business);
                row.push(item.ModID == -1 ? "System Admin" : item.strModule);
                row.push(item.SubModID == -1 ? "All Modules" : item.strSubModule); 
                row.push(item.isActive == 1 ? '<span class="badge bg-label-success me-1"> Active </span>' : '<span class="badge bg-label-danger me-1">Disabled</span>');         
                row.push('<button type="button" class="btn btn-danger" style="margin-left:3px" onclick="onDelRole('+item.RID+',\''+item.strSubModule+'\')"><i class="fa fa-trash"></i></button>');           
                if(row.length != 0)
                    arrData.push(row);
            }

            DTSysAccess.fnClearTable();
            if(arrData.length > 0)
            DTSysAccess.fnAddData(arrData);
        }
        getAllocatedAssets();
    }

    function tblMyAssets() {
        var arrCols = [
            { "sTitle": "Asset Type" },
            { "sTitle": "Model" },
            { "sTitle": "Date Allocated" },
            { "sTitle": "Allocated By" },
            { "sTitle": "" }
        ];
        DTAsset = $("#tblMyAssets").dataTable({
            "autoWidth": false,
            "iDisplayLength": 15,
            "bLengthChange": false,
            "bPaginate": false,
            "bInfo": false,
            "searching": false,
            "aaData": new Array(),
            "aoColumns": arrCols,
            "aaSorting": [[1, "asc"]]
        });
    }

    function getAllocatedAssets() {
        let data = {
            process: "getAssetAllocation",
            AssetID: inID,
            isFIN: 0,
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
                row.push(item.TypeDesc);
                row.push(item.ModelDesc);
                row.push(item.DateAllocated);
                row.push(item.AllocatedBy);
                row.push(item.isActive == 1 ? '<div class="alert alert-dark" role="alert">Current </div>' : '<div class="alert alert-warning" role="alert">Past Allocation</div>');
                arrData.push(row);
            }
            DTAsset.fnClearTable();
            DTAsset.fnAddData(arrData);
        }
    }

    function onDelRole(cID,strRole) {
        $("#lblRole").html(strRole);
        nID = cID;
        $("#mdlRoleDel").modal('show');
    }

    function confirmDel(){

        let data = {
            process : "delBizRole",
            inID: nID,
            nUpdatedBy: appUserID
        };
        $.ajax({
            type:"POST",
            url:loginURL,
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                const { flag, title, msg, type } = data[0];
            if (flag) {
                Swal.fire(title, msg, type);
                getRoles();
                $('#mdlRoleDel').modal('toggle'); 
            } else {
                showToast(type, "tf", msg, title);
            }
            },
            error : OnError
        });
    }

    function viewUserAccess(inID) {
        
        //console.log(DTSysAccess);
        for (let i = 0; i < arrAccess.length; i++) {
            if(arrAccess[i].RID == inID){
                nRID = arrAccess[i].RID;
                $("#cbSystem").val(arrAccess[i].SysBizID).change();
                $("#cbAccess").val(arrAccess[i].ModID).change();
                $("#cbSubAccess").val(arrAccess[i].SubModID).change()
                arrAccess[i].isActive == "1" ? $('#chkAccessActive').bootstrapToggle('on') : $('#chkAccessActive').bootstrapToggle('off');

                $('#mdlRole').modal('show',
                    'handleUpdate',{
                        backdrop: 'static',
                        keyboard: false
                    });
            }
        }
        
    }