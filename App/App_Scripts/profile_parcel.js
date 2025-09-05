let vhlTableContents,DTClient,inID = 0,inWorkID = 0;
let DTEmpDocs,DTTokens;
$(document).ready(function(e) {
    //checkSession();
    let query = getParams(document.location.search);
    if(!query.pageID){
        inID = appUserID;
    }else {
        inID = query.pageID;
    }

    SetupProfile();
    // //Update Personal Info
    $("#btnEditClient").on("click", function (e) { e.preventDefault(); viewClient(); });
    $("#btnSaveButtons").on("click", function (e) { e.preventDefault(); onClickUpdateToken(); });
    
    $(".parNav").on("click", function (e) { e.preventDefault(); OnClickButtons(this); });
    $("#btnSaveButtons").on("click", function (e) { e.preventDefault(); onClickUpdateToken(); });
    
    
    $("#btnPlaceOrder").on("click", function (e) { e.preventDefault(); saveOrder(); });
    
    // //Upload pic
    $("#btnUploadPic").on("change", function (e) { e.preventDefault(); showPreview(this); });

    //Dynamix
    var max_fields = 20;
    var wrapper = $(".divParcel");
    var add_button = $(".add_parcel");

    var x = 1;
    $(add_button).click(function (e) {
        e.preventDefault();
        if (x < max_fields) {
            x++;
            //$(wrapper).append('<div><input type="text" name="mytext[]"/><a href="#" class="delete">Delete</a></div>'); //add input box
            $(wrapper).append(addExposureInput()); //add input box
            $("#lblParcels").html(x);
        } else {
            alert('You Reached the limits')
        }
    });

    $(wrapper).on("click", ".delete", function (e) {
        e.preventDefault();
        $(this).closest('.row').remove();
        x--;
        $("#lblParcels").html(x);
    });
});

function setupDT() {
    tblClients();
    vtblEmpDocs();
    tblMyAssets();
    tblExperience();
}

function SetupProfile() {
    cbLookup(2,"cbdCountry",false,"Country");
    cbLookup(1,"Province",true," Province");
    cbLookup(3,"cbPType",false," Type");
    getComboID("business_parcels"
        ,"RID"
        ,"ParcelID"
        ,"cbContent"
        ,"BizID"
        ,'5'
        ,false," content");
    //cbLookup(8,"cbBizType",false," Company types");
    LoadClient();
}

function OnClickButtons(ele) {
    let a = ele.firstChild.nextSibling.id;
    switch (a) {
        case "liResC":
            $("#liBizC").removeClass("active");
            $("#liResC").addClass("active");
            $("#lblBusiness").html("Building / Floor / Unit");
            break;
        case "liBizC":
            $("#liResC").removeClass("active");
            $("#liBizC").addClass("active");
            $("#lblBusiness").html("Company Name");
            $("#divCountry").addClass('hidden');
            break;
        case "liResD":
            $("#liBizD").removeClass("active");
            $("#liResD").addClass("active");
            $("#liBizDI").removeClass("active");
            $("#lblDelivery").html("Building / Floor / Unit");
            $("#divCountry").addClass('hidden');
            break;
        case "liBizD":
            $("#liResD").removeClass("active");
            $("#liBizD").addClass("active");
            $("#liBizDI").removeClass("active");
            $("#lblDelivery").html("Company Name");
            $("#divCountry").addClass('hidden');
            break;
        case "liBizDI":
            $("#liBizD").removeClass("active");
            $("#liResD").removeClass("active");
            $("#liBizDI").addClass("active");
            $("#lblDelivery").html("Building / Floor / Unit");
            $("#divCountry").removeClass('hidden');
            break;
        default:
            break;
    }

}

function OnContentsRowClicked(event, objTR,inTable) {
    $(event.target).parent().parent().find("td").removeClass('selected');
    $(event.target).parent().find("td").addClass('selected');
    var rowData;
    if(inTable ==1) {rowData = vhlTableContents.fnGetData(objTR);}
    if(inTable ==2) {rowData = DTClient.fnGetData(objTR);}
    //console.log(JSON.stringify(rowData));
    if (rowData && rowData.length > 0) {
        var nRID = rowData[0];
        if(inTable == 1){viewExperience(nRID);}
        if(inTable == 2){viewClient(nRID);}
    }
}

////////////////////////////////////////////////////////
//--------------- Profile Picture  --------------------/
////////////////////////////////////////////////////////

function showPreview(objFileInput) {
    if (objFileInput.files[0]) {
        var fileReader = new FileReader();
        fileReader.onload = function (e) {
            $("#targetLayer").html('<img src="'+e.target.result+'" class="upload-preview" />');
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

function LoadClient() {
    let data = {
        "process": "getAllClient",
        BizID : inID,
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
        success: function (data) {
            //Sconsole.log(data,inID);
                arrClient = data;
                onSuccessLoadClient();
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onSuccessLoadClient() {
    Client = arrClient[0];
    console.log(Client);
    if(arrClient.length>0){
        

        if(Client.profile == 0){
            $("#targetLayer").html('<img alt="Profile Picture" src="assets/img/'+Client.profile+'" class="upload-preview" />');
        }

        $("#txtBldngName").val(Client.Trading);
        $("#cbBizType").val(Client.Type).change();
        $("#txtCouriers").val(Client.Courier);
        $("#txtAddress").val(Client.BizAddress);
        $("#txtSuburb").val(Client.Town);
        $("#txtCity").val(Client.City);
        $("#txtPostal").val(Client.Postal);
        $("#cbProvince").val(Client.Province).change();

        //Contact
       $("#txtContactName").val(Client.FirstName+" "+Client.LastName);
        $("#txtContactNumber").val(Client.Contact);
        var clientEmail = Client.Email;
        clientID = Client.bizrid;
    }
}

function viewClient() {
    console.log(Client);

    $("#txtName").val(Client.Name);
    $("#txtContact").val(Client.Contact);
    $("#txtEmail").val(Client.Email);
    $("#txtCompany").val(Client.Company);
    $("#txtAddress").val(Client.Address);
    //viewNotes();

    $("#mdlClient").modal('show',{
        backdrop: 'static',
        keyboard: false  // to prevent closing with Esc button
    });
}

function onClickViewClient() {

    let data = {
        "process": "getmypages",
        "inID": inID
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

function onSuccessLoadClientPages(data) {
    console.log(data);
    $("#lsMyPages").html('')  ;  
    if (data && data.length > 0) {
        for (var i = 0; i < data.length; i++) {
            var item = data[i];
            $("#lsMyPages").append(
            '<li class="d-flex mb-4 pb-1"> '+
            '                   <div class="avatar flex-shrink-0 me-3">'+
            '                     <span class="avatar-initial rounded bg-label-primary"'+
            '                       ><i class="bx bx-mobile-alt"></i'+
            '                     ></span>'+
            '                   </div>'+
            '                   <div class="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">'+
            '                     <div class="me-2">'+
            '                       <h6 class="mb-0">'+item.FullName+'</h6>'+
            '                       <small class="text-muted"><a href="'+item.PageURL+'"  target="_blank"> Page Link </a></small>'+
            '                     </div>'+
            '                     <div class="user-progress">'+
            '                       <small class="fw-semibold">'+item.DateCreated+'</small>'+
            '                     </div>'+
            '                   </div>'+
            '</li>')  ;
        }
        $("#lblPageCount").html(data.length)
    }

    $("#mdlClientAssest").modal('show',{
        //backdrop: 'static',
        keyboard: false
    });

}
////////////////////////////////////////////////////////
//--------------- Parcel Additions --------------------/
////////////////////////////////////////////////////////

function addExposureInput() {
    let newID = randomId();
    let a = 'cdType_' + newID;
    let b = 'cbCont_' + newID;

    let newInput = '<div class="row mt-2">' +
            '                              <div class="col-md-1">' +
            '                                <select class="form-select inType" id="'+a+'" name="'+a+'"></select>' +
            '                                </div>  ' +
            '                                <div class="col-md-2">' +
            '                                  <div class="input-group input-group-merge">' +
            '                                    <input type="number" id="txtLength" name="txtLength" placeholder="Length" class="form-control inLength" >' +
            '                                    <span class="input-group-text">cm</span>' +
            '                                  </div>' +
            '                                  </div>  ' +
            '                                  <div class="col-md-2">' +
            '                                    <div class="input-group input-group-merge">' +
            '                                      <input type="number" id="txtWidth" name="txtWidth" placeholder="Width" class="form-control inWidth" >' +
            '                                      <span class="input-group-text">cm</span>' +
            '                                    </div>' +
            '                                    </div>' +
            '                              <div class="col-md-2">' +
            '                                <div class="input-group input-group-merge">' +
            '                                  <input type="number" id="txtHeight" name="txtHeight" placeholder="Height" class="form-control inHeight" >' +
            '                                  <span class="input-group-text">cm</span>' +
            '                                </div>' +
            '                              </div>' +
            '                              <div class="col-md-2">' +
            '                                  <div class="input-group input-group-merge">' +
            '                                    <input type="number" id="txtWeight" name="txtWeight" placeholder="Weight" class="form-control inWeight" >' +
            '                                    <span class="input-group-text">cm</span>' +
            '                                  </div>' +
            '                              </div>' +
            '                              <div class="col-md-2">' +
            '                                <select class="form-select inContent" id="'+b+'" name="'+b+'">' +
            '                                  <option value="0"> Select Content</option>' +
            '                                </select>' +
            '                            </div>' +
            '                           <div class="col-md-1">         ' +
            '                               <div class="input-group">' +
            '                                   <button class="btn btn-danger btn-flat delete"><box-icon animation="tada" size="xs" type="solid" color="white" name="trash-alt"></button>' +
            '                               </div>' +
            '                           </div' +
            '                          </div>' ;


            cbLookup(3,a,false," Type");

            getComboID("business_parcels"
                ,"RID"
                ,"ParcelID"
                ,b
                ,"BizID"
                ,'5'
                ,false," content");

    return newInput;
}

function randomId() {
    const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
    return uint32.toString(16);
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
//--------------- My Parcel   --------------------/
////////////////////////////////////////////////////////

function saveOrder()
{

    if ($("#cbType_12").val() == "0" || ($("#cdExpo_12").val() == "0")) {
        showToast('warning', 'tr', "Please select atleast 1 exposure and exposure type", "Exposure");
        return;
    }

    let o = {
        "process": "SaveParcelOrder",
        //Collection details
        txtContactName:  $("#txtContactName").val(),
        txtContactNumber: $("#txtContactNumber").val(),
        txtBldngName: $("#txtBldngName").val(),
        txtAddress:  $("#txtAddress").val(),
        txtSuburb: $("#txtSuburb").val(),
        txtCity: $("#txtCity").val(),
        txtPostal: $("#txtPostal").val(),
        cbProvince:  $("#cbProvince option:selected").val(),
         //Delivery details
        txtdContactName:  $("#txtdContactName").val(),
        txtdContactNumber: $("#txtdContactNumber").val(),
        txtdBldngName: $("#txtdBldngName").val(),
        txtdAddress:  $("#txtdAddress").val(),
        txtdSuburb: $("#txtdSuburb").val(),
        txtdCity: $("#txtdCity").val(),
        txtdPostal: $("#txtdPostal").val(),
        cbdProvince:  $("#cbdProvince option:selected").val(),
        cbdCountry:  $("#cbdCountry option:selected").val(),

        //Contact
        arrParcelList : JSON.stringify(parcelList()),
        //arrParcelList : parcelList(),
        txtParcelNotes: $("#txtParcelNotes").val(),

        //Last work experience
        ClientID: clientID,
        updateBy: appUserID
    };


    console.log(o);

    $.ajax({
        type: "POST",
        url: "../Web/app_data/service.php",
        data: $.param(o),
        dataType: "json",
        success: function (data) {
            //let data = data1[0];
            console.log(data);
            if(data.flag){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error: OnError
    });
}

function OnClickPlaceOrder(event, objTR) {
    swal.fire({
        title :'Order Place',
        text:'Order has been successfully placed with Ref number LN000215',
        type:'success',
        imageUrl: 'assets/img/illustrations/barcode.png',
        imageWidth: 400,
        imageHeight: 200,
        imageAlt: 'Custom image'
    });
}

function parcelList()
{
    var parcelObj = {};
    var arrParcel = new Array();

    var arrType = document.getElementsByClassName("inType");
    var arrLength = document.getElementsByClassName("inLength");
    var arrWidth = document.getElementsByClassName("inWidth");
    var arrHeight = document.getElementsByClassName("inHeight");
    var arrWeight = document.getElementsByClassName("inWeight");
    var arrContent = document.getElementsByClassName("inContent");

    for (var i = 0; i < arrType.length; i++) {

            parcelObj["Type"] = arrType[i].value;
            parcelObj["Length"] = arrLength[i].value;
            parcelObj["Width"] = arrWidth[i].value;
            parcelObj["Height"] = arrHeight[i].value;
            parcelObj["Weight"] = arrWeight[i].value;
            parcelObj["Content"] = arrContent[i].value;
            arrParcel.push(parcelObj);
            parcelObj = {};
    }


    return arrParcel;
}
////////////////////////////////////////////////////////
//--------------- My Barcodes   --------------------/
////////////////////////////////////////////////////////

function tblMyToken() {
    var arrCols = [
        { "sTitle": "RID","bVisible" : false},
        { "sTitle": "Token" },
        { "sTitle": "Pages" },
        { "sTitle": "Used" },
        { "sTitle": "Date Generated" }
    ];
    DTTokens = $("#tblTokens").dataTable({
        "autoWidth": false,
        "iDisplayLength": 10,
        "bLengthChange": false,
        "bPaginate": true,
        "bInfo": true,
        "aaData": new Array(),
        "aoColumns": arrCols,
        "aaSorting": [[1, "asc"]]
    });
}

let arrAssetData = new Array()
function loadTokens() {
    let data = {
        "process": "getTokenData",
        "inID": inID
    };
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: onSuccessLoadTokens,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onSuccessLoadTokens(data) {
    //console.log(data);
    if (data && data.length > 0) {
        $("#lblTokenCount").html(data.length);
        arrAssetData = data;
        let arrData = new Array();
        let row;
        for (let i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];
            row.push(item.RID);
            row.push(item.Token);
            row.push(item.tCount);
            row.push(item.tUsed);
            row.push(item.DateUpdated);
            arrData.push(row);
        }
        DTTokens.fnClearTable();
        DTTokens.fnAddData(arrData);
    }

    onClickViewClient();
}

function onClickUpdateToken() {

    if( $("#cbTokens").val() == "0"){
        showToast('warning','tr',"Please select a token","Login Account");
        return;
    }

    let data = {
        "process": "UpdateToken",
        "Token": "001",
        "ClientID": inID,
        "TokenCount": $("#cbTokens").val(),
        "Notes": $("#txtTokenNotes").val(),
        "update_id": appUserID
    };

    console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            console.log(data);
                Swal.fire(
                    ''+data[0].title+'',
                    ''+data[0].msg+'',
                    ''+data[0].type+''
                );
                $("#requestToken").modal('hide');
                loadTokens();
        },
        error : OnError
    });
}

