let DTRequests, userFullName="", userContact="";
let docID = 0,nRequestID = 0;
let inBizID = 0;
$(document).ready(function (e) {
    let userEmail = getCookie("Email");
    console.log("User Email from cookie:", userEmail);
    getUserByEmail(userEmail, function (user) {
        // this function runs after AJAX completes
        userFullName = user.Name + " " + user.Surname;
        userContact = user.Contact;
        userEmail = user.Email;

        console.log("userFullName: ", userFullName, "userContact: ", userContact);

    });

    if (userEmail.includes("@narine.co.za") || userEmail.includes("@imogene.co.za")) {
        externalUser = true;
    }

    if (!externalUser) {
        $('#internalMenu').hide();
        $('#clientMenu').show();
    } else {
        $('#internalMenu').show();
        $('#clientMenu').hide();
    }

    setupPage();
    
    // Initialize form validation
    initializeFormValidation();
    
    $(document).on("click", "#tblRequests tbody tr", function (event) { OnRequestContentsRowClicked(event, this); });
    $("#btnNewRequest").on("click", function (e) { e.preventDefault(); onClickNewRequest(); });
    $("#btnSaveRequest").on("click", function (e) { e.preventDefault(); onClickSaveRequest(); });
     //Get Allocation
     $("#btnUploadDocument").on("click", function (e) { e.preventDefault(); onClickUploadDocument(); });


    ///Add Request Note
    $("#btnAddNote").on("click", function (e) { e.preventDefault(); onClickAddNote(); });

    // Reset form button
    $("#itRequestModal .btn-secondary").on("click", function (e) { 
        e.preventDefault(); 
        resetRequestForm(); 
    });

    //$('#itRequestModal').on('hidden.bs.modal', function () { $('#documentsList').empty(); });

});

//==================================================
//***************   Form Validation  ***************/
//==================================================

function initializeFormValidation() {
    $("#frmRequest").validate({
        rules: {
            txtFullName: {
                required: true,
                minlength: 2,
                maxlength: 100
            },
            txtPhone: {
                required: true,
                phoneUS: true
            },
            cbDepartment: {
                required: true
            },
            txtEmail: {
                required: true,
                email: true
            },
            cbRequestType: {
                required: true
            },
            cbPriority: {
                required: true
            },
            txtDescription: {
                required: true,
                minlength: 10,
                maxlength: 1000
            },
            txtErrorMessage: {
                maxlength: 500
            },
            txtSteps: {
                maxlength: 1000
            },
            fileDocument: {
                extension: "jpg|jpeg|png|gif|pdf|doc|docx|xls|xlsx|txt",
                maxsize: 5242880 // 5MB in bytes
            },
            chkTerms: {
                required: true
            }
        },
        messages: {
            txtFullName: {
                required: "Please enter your full name",
                minlength: "Name must be at least 2 characters long",
                maxlength: "Name cannot exceed 100 characters"
            },
            txtPhone: {
                required: "Please enter your phone number",
                phoneUS: "Please enter a valid phone number"
            },
            cbDepartment: {
                required: "Please select your department"
            },
            txtEmail: {
                required: "Please enter your email address",
                email: "Please enter a valid email address"
            },
            cbRequestType: {
                required: "Please select a request type"
            },
            cbPriority: {
                required: "Please select a priority level"
            },
            txtDescription: {
                required: "Please describe your problem",
                minlength: "Description must be at least 10 characters long",
                maxlength: "Description cannot exceed 1000 characters"
            },
            txtErrorMessage: {
                maxlength: "Error message cannot exceed 500 characters"
            },
            txtSteps: {
                maxlength: "Steps cannot exceed 1000 characters"
            },
            fileDocument: {
                extension: "Please upload a file with a valid extension.",
                maxsize: "File size cannot exceed 5MB"
            },
            chkTerms: {
                required: "Please accept the terms and conditions"
            }
        },
        errorElement: 'span',
        errorClass: 'text-danger',
        highlight: function(element) {
            $(element).addClass('is-invalid');
        },
        unhighlight: function(element) {
            $(element).removeClass('is-invalid');
        },
        errorPlacement: function(error, element) {
            if (element.attr("type") == "checkbox") {
                error.insertAfter(element.parent());
            } else {
                error.insertAfter(element);
            }
        },
        submitHandler: function(form) {
            // Form is valid, proceed with submission
            onClickSaveRequest();
            return false;
        }
    });

    // Add custom validation method for file extension
    $.validator.addMethod("extension", function(value, element, param) {
        param = typeof param === "string" ? param.replace(/,/g, '|') : "png|jpe?g|gif";
        return this.optional(element) || value.match(new RegExp("\\.(" + param + ")$", "i"));
    }, $.validator.format("Please upload a file with a valid extension."));

    // Add custom validation method for file size
    $.validator.addMethod("maxsize", function(value, element, param) {
        if (this.optional(element)) {
            return true;
        }
        if (element.files && element.files[0]) {
            return element.files[0].size <= param;
        }
        return true;
    }, $.validator.format("File size must be less than {0} bytes."));

    // Add custom validation method for phone numbers
    $.validator.addMethod("phoneUS", function(phone_number, element) {
        phone_number = phone_number.replace(/\s+/g, "");
        return this.optional(element) || phone_number.length > 9 &&
            phone_number.match(/^(\+?1-?)?(\([0-9]{3}\)|[0-9]{3})-?[0-9]{3}-?[0-9]{4}$/);
    }, "Please specify a valid phone number");
}


//==================================================
//***************   General  **********************/
//==================================================



function setupPage() {
    tblRequests();
    cbLookup(49,'cbDepartment',false,'Department');
    cbLookup(10,'cbRequestType',false,'Request Type');
    cbLookup(3,'cbPriority',false,'Priority');
    //cbLookup(17,'Model',true,'Model');
    //cbLookup(18,'inStatus',true,'Status');
    //cbLookup(32,'cbDocAccess',false,'Access');
    //getCombo("lkp_documents","RID","format","cbdocFormat",false,"Document Format");
    //getCombo("sys_business","RID","Name","cbBusiness",false,"Business");


    loadRequests();
}

//==================================================
//***************   Load Assets *******************/
//==================================================

let arrRequests = new Array()


//============== View Requests ======================/

function OnRequestContentsRowClicked(event, objTR) {
    $(event.target).parent().parent().find("td").removeClass('selected');
    $(event.target).parent().find("td").addClass('selected');
    var rowData = DTRequests.fnGetData(objTR);
    //console.log(rowData);
    if (rowData && rowData.length > 0) {
        var nRID = rowData[0];
        viewRequest(nRID);
    }
}


function viewRequest(inID) {
    setID(inID);
    console.log("viewRequest: ",inID);
    for (let i = 0; i < arrRequests.length; i++) {
        if (arrRequests[i].RID == inID) {
            console.log("arrRequests[i]: ", arrRequests[i]);
            $("#txtFullName").val(arrRequests[i].FullName);
            $("#txtPhone").val(arrRequests[i].Phone);
            $("#cbDepartment").val(arrRequests[i].Department).change();
            $("#txtEmail").val(arrRequests[i].Email);
            $("#cbRequestType").val(arrRequests[i].ReqtypeID).change();
            $("#cbPriority").val(arrRequests[i].PriorityID).change();
            $("#txtDescription").val(arrRequests[i].Description);
            $("#txtErrorMessage").val(arrRequests[i].ErrorMessage);
            $("#txtSteps").val(arrRequests[i].Steps);
            //viewDocs();
            onClickGetNotes();
        }
    }
    $("#itRequestModal").modal('show','static');
    $("#itRequestModal").modal({'data-bs-backdrop': "static"});
}

function setID(inID) {
    nRequestID = inID;
}

function resetForm() {
    $("#cbHelpers").val('0').change();
    $("#txtRate").val("") ; $("#txtAllocationeNotes").val("");
    $("#requestToDate").val(""); $("#requestDate").val( ""); $("#cbServiceInt").val('0').change() ;

}

function resetRequestForm() {
    $('#frmRequest').trigger("reset");
    $("#frmRequest").validate().resetForm();
    $('.is-invalid').removeClass('is-invalid');
    $('.text-danger').remove();
}

//==================================================
//***************   Allocation *********************/
//==================================================

function onClickAddNote(){
    addNote("txtNoteComments",RequestNote,nRequestID);
    
}

let arrDocs = new Array();

function onClickGetNotes() {
        viewNotes(nRequestID,RequestNote,"divRequestNotes");
}

//==================================================
//************ Manage Request *********************/
//==================================================

function onClickNewRequest() {
    inID = 0;
    $('#requesterInfo').hide();
    $('#errorMsg').hide();
    $('#divReproduce').hide();
  
    $('#frmRequest').trigger("reset");
    $("#itRequestModal").modal('show',backdrop= 'static');
}



//==================================================
//************ System Documents ********************/
//==================================================

function tblRequests() {
    let arrCols = [
        { "sTitle": "RID", "bVisible": false  },
        { "sTitle": "Ref ID" },
        { "sTitle": "Name" },
        { "sTitle": "Contact" },
        { "sTitle": "Request Type" },
        { "sTitle": "Date Logged" },
        { "sTitle": "Logged By" },
        { "sTitle": "" }

    ];
    DTRequests = $("#tblRequests").dataTable({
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

function onClickSaveRequest() {
    // Check if form is valid using jQuery validation
    if (!$("#frmRequest").valid()) {
        return false;
    }
    let id = getCookie("BizID");

    console.log("cbDepartment val: ", $('#cbDepartment').val());
    var formData = new FormData();
    formData.append('nRefID', nRequestID || 0);
    /* formData.append('nBizID', inBizID || 0);*/
    formData.append('nBizID', id || 0);
    //formData.append('strFullName', $('#txtFullName').val().trim());
    //formData.append('strPhone', $('#txtPhone').val().trim());
    formData.append('strFullName', userFullName.trim());
    formData.append('strPhone', userContact.trim());
    formData.append('strDepartment', $('#cbDepartment').val());
    formData.append('strEmail', userEmail.trim());
    formData.append('strRequestType', $('#cbRequestType').val());
    formData.append('strPriority', $('#cbPriority').val());
    formData.append('strDescription', $('#txtDescription').val().trim());
    formData.append('strErrorMessage', $('#txtErrorMessage').val().trim());
    formData.append('strSteps', $('#txtSteps').val().trim());
    formData.append('nStatusID', $('#cbPriority').val());
    formData.append('updateID', appUserID || 0);
    
    // Only append file if one is selected
    if ($('#fileDocument')[0].files.length > 0) {
        formData.append('file', $('#fileDocument')[0].files[0]);
    }
    formData.append('process', "saveRequest");
    

    //console.log(inID,inBizID);
    // Submit form data
     $.ajax({
        type: 'post',
        url: 'app_data/service.php',
        beforeSend: function() {
            BlockUI();
        },
        data: formData,
        success: function(response) {
            try {
                console.log(response);
                let data = JSON.parse(response);
                
                if (data[0].flag) {
                    // Success - show alert and refresh
                    Swal.fire(
                        data[0].title,
                        data[0].msg, 
                        data[0].type
                    );
                    $('#itRequestModal').modal('hide');
                    $('#frmRequest').trigger("reset");
                    $("#frmRequest").validate().resetForm();
                    // Refresh the table if it exists
                    if (typeof loadSystemDoc === 'function') {
                        loadSystemDoc();
                    }
                } else {
                    // Error - show toast
                    showToast(data[0].type, 'tr', data[0].msg, data[0].title);
                }
            } catch (e) {
                console.error('Error parsing response:', e);
                showToast('error', 'tr', 'Invalid response from server', 'Error');
            }
        },
        processData: false,
        contentType: false,
        error: function(xhr, status, error) {
            console.error('Ajax error:', error);
            showToast('error', 'tr', 'Failed to submit request. Please try again.', 'Error');
            OnError(xhr, status, error);
        },
        complete: function() {
            UnBlockUI();
        }
    }); 
}

function loadRequests() {
    let id = getCookie("BizID");
    console.log("id: ", id);
    let data = {
        process: "getClientRequests",
        inBizID: getCookie("BizID")
    };


    let $list = $('#documentsList');
    $list.empty();

    console.log("loadRequests: ", data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success: onSuccessLoadRequests,
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onSuccessLoadRequests(requestData) {
    console.log("onSuccessLoadRequests: ",requestData);
    arrRequests = requestData;
    DTRequests.fnClearTable();
    if (arrRequests && arrRequests.length > 0) {
        $("#lblAttachments").html(arrRequests.length);
        var arrData = new Array();
        var row;
        for (var i = 0; i < arrRequests.length; i++) {
            row = new Array();

            var item = arrRequests[i];
            
            row.push(item.RID);
            row.push(item.ReferenceNumber);
            row.push(item.FullName);
            row.push(item.Phone);
            /*  row.push(item.strReqTypeID);*/
            row.push(item.RequestType);
            //row.push(item.ReqtypeID);
            row.push(item.DateCreated);
            row.push(item.FullName);
            row.push('<button onclick="onClickDeleteDoc('+item.RID+',\'' + item.fileName +'\')" class="btn btn-danger btn-flat delete"><span class="fa fa-trash"></span> </button>');
            arrData.push(row);

            //load the attachments            

            let $list = $('#documentsList');
            $list.empty();
            let $link = '<a href="docs/' + item.FileName + '" download="' + item.OriginalFilename + '">' + item.OriginalFilename + '</a>'
            let $li = $("<li>").append($link);
            $list.append($li);
        }
        //DTRequests.fnClearTable();
        DTRequests.fnAddData(arrData);
    }
}

function getLookUpByID(id) {
    let data = {
        process: "getLookupByID",
        nRID: id
    };
    console.log("getLookUpByID: ", data);

    $.ajax({
        type: 'post',
        url: 'app_data/service.php',
        data: data,
        success: function (response) {
            try {
                console.log('getLookUpByID response: ', response);
                let data = JSON.parse(response);
                console.log('response data: ', data);

                
            } catch (e) {
                console.error('Error parsing response:', e);
                showToast('error', 'tr', 'Invalid response from server', 'Error');
            }
        },
        processData: false,
        contentType: false,
        error: function (xhr, status, error) {
            console.error('Ajax error:', error);
            showToast('error', 'tr', 'Failed to submit request. Please try again.', 'Error');
            OnError(xhr, status, error);
        },
        complete: function () {
            UnBlockUI();
        }
    });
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

function getUserByEmail(email, callback) {
    let data = { process: "getBizUserByEmail", strEmail: email };

    $.ajax({
        type: 'post',
        url: 'app_data/service.php',
        data: data,
        success: function (response) {
            try {
                let data = JSON.parse(response);

                if (Array.isArray(data) && data.length > 0) {
                    let user = data[0];
                    if (callback) callback(user);
                } else {
                    console.warn("No user data found for this email");
                    if (callback) callback(null);
                }
            } catch (e) {
                console.error('Error parsing response:', e);
                if (callback) callback(null);
            }
        },
        error: function (xhr, status, error) {
            console.error('Ajax error:', error);
            if (callback) callback(null);
        }
    });
}

