let cID,mUDI,nString,inEmail;
let DTClients,DTProducts;
let DTClientDoc,nProgress = 0;

$(document).ready(function(e) {
    checkSession();
    setupDT();
    
    //Add client
    $("#btnUpdateBioData").on("click", function (e) { e.preventDefault(); onClickUpdateBioData(); });

    $("#cbPages").on("change", function (e) { e.preventDefault(); onLoadBioData(this.value); });
    $("#CBTokens").on("change", function (e) { e.preventDefault(); onSelectTokens(this.value); });
    
//Obituary
    $("#btnUpdateObituary").on("click", function (e) { e.preventDefault(); onClickUpdateObituaryData(); });
//Programme
    $("#btnUpdateProgramme").on("click", function (e) { e.preventDefault(); onClickUpdateProgrammeData(); });
//Programme
    $("#btnUpdateFamilyContact").on("click", function (e) { e.preventDefault(); onClickUpdateContactData(); });
//Locations
    $("#btnUpdateLocations").on("click", function (e) { e.preventDefault(); onClickUpdateLocationData(); });
//Locations
    $("#btnUploadPic").on("click", function (e) { e.preventDefault(); onClickUploadImage(); });

    $(".datepicker").pickadate({
        selectMonths: true,
        selectYears: true
    });

    $("#txtHomeLocation").keypress(function () {
        AutoCompleteGEO("#txtHomeLocation", "addressGeoValue")
    });
    $(document).on("click", ".addressGeoValue", function (selection) { GEOSelectAddress(selection); });
    $("#txtServiceLocation").keypress(function () {
        AutoCompleteGEO("#txtServiceLocation", "addressGeoValue")
    });
    $("#txtCemeteryLocation").keypress(function () {
        AutoCompleteGEO("#txtCemeteryLocation", "addressGeoValue")
    });



    $(document).on("click", ".addressGeoValue", function (selection) { GEOSelect(selection, "txtAddress"); });

    // $("#btnNewDocument").on("click", function (e) { e.preventDefault(); updateDocuments(); });

    // $(document).on("click", "#tblClientDocs tbody tr", function (event) { OnDocRowClicked(event, this); });


    $.validator.addMethod("verDropdown",
    function (value, element, arg) {
            return arg !== value;

        }, "* Required"
    );

    $("#frmBioData").validate({
        onkeyup: false,
        rules: {
            "cbTitle": { verDropdown: '0' },
            "txtName": { required: true },
            "txtSurname": { required: true },
            "txtDateBirth": { required: true },
            "txtDateDeath": { required: true },
            "txtDateBuried": { required: true }
        },
        messages: {
            "cbTitle": { verDropdown: " * Required" },
            "txtName": { required: " * Required" },
            "txtSurname": { required: " * Required" },
            "txtDateBirth": { required: " * Required" },
            "txtDateDeath": { required: " * Required" },
            "txtDateBuried": { required: " * Required" }

        }
    });

    $("#frmContact").validate({
        onkeyup: false,
        rules: {
            "cbcTitle": { verDropdown: '0' },
            "txtcName": { required: true },
            "txtcSurname": { required: true },
            "txtcContact": { required: true },
            "txtAltContact": { required: true },
            "txtEmail": { required: true },
            "txtVoteThanks": { required: true }
        },
        messages: {
            "cbcTitle": { verDropdown: " * Required" },
            "txtcName": { required: " * Required" },
            "txtcSurname": { required: " * Required" },
            "txtcContact": { required: " * Required" },
            "txtAltContact": { required: " * Required" },
            "txtEmail": { required: " * Required" },
            "txtVoteThanks": { required: " * Required" }

        }
    });

    nicEditors.allTextAreas();

    var tour = {
        data : [
          { element: '#cbPages', 'tooltip' : 'Use this page select to create a new page or select an already created page' },
          { element: '#CBTokens', 'tooltip' : 'Use this drop down menu to select a Token to create a page' },
          //{ element: 'ul li:last a', 'tooltip' : 'The last link of some ul list' },
          //{ element: '.class', 'tooltip' : 'A tooltip for some class' }
        ],
        welcomeMessage: 'Welcome to the Send Off page',
        controlsPosition : 'BR',
        buttons: {
            next  : { text : 'Next &rarr;', class : 'rounded-pill btn-primary'},
            prev  : { text : '&larr; Previous', class: 'rounded-pill btn-primary' },
            start : { text : 'Start', class: 'btn rounded-pill btn-primary' },
            end   : { text : 'End', class: 'btn rounded-pill btn-primary' }
        },
        controlsCss: {
            background: 'rgba(124, 124, 124, 0.9)',
            color: '#fff',
            width: '400px',
            'border-radius': 0
        }
      }
      
      $.fn.aSimpleTour(tour);
});

//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
let arrMemeberData = new Array();

    function setupDT(){
        tblDTImages();
        loadTokens();
        loadMyPages();
        nProgress = parseInt(0);
    }


    function onClickAddNote(){
        addNote("txtComments",ClientNote,cID);
    }

    let availTokens = 0, usedTokens = 0;
    var arrTokens = new Array();
    function loadTokens() {

        $("#CBTokens").empty();
        $("#CBTokens").append('<option value="0">Select Token</option>');
        

        let data = {
            "process": "getTokenData",
            "inID": appUserID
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
                console.log(data);
                arrTokens = data;
            $.each(data,function (i,item) {
                $("#CBTokens").append('<option value="' + data[i].Token + '">Tokens : ' + data[i].tCount + ' | Used : ' + data[i].tUsed + '</option>')
            });
            },
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSelectTokens(inToken) {
        console.log(inToken);
        availTokens = 0, usedTokens = 0;
        for (let i = 0; i < arrTokens.length; i++) {
            if(arrTokens[i].Token == inToken){
                availTokens = arrTokens[i].tCount;
                usedTokens = arrTokens[i].tUsed;
            }
            
        }
        console.log(availTokens,usedTokens);
    }

    function loadMyPages() {
        $("#cbPages").empty();
        $("#cbPages").append('<option value=""> Select </option>');
        $("#cbPages").append('<option value="0"> New Page </option>');
        let data = {
            "process": "getmypages",
            "inID": appUserID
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
            $.each(data[0],function (i,item) {
                $("#cbPages").append('<option value="' + data[0][i].RID + '">' + data[0][i].FullName + '</option>')
            });
            },
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

//==================================================|
//------------  Bio Data  --------------------|
//==================================================|

    let arrAllocations = new Array();
    let inBioRID = 0;
    function onClickUpdateBioData(){

        if(!$("#frmBioData").valid())
            return;

        if($("#CBTokens").val() == "0"){
            showToast('warning','tr',"Please select a token","Token ");
            return;
        }
        if(usedTokens == availTokens){
            showToast('warning','tr',"Selected token has been depleted, please select a free token of request more page tokens","Token ");
            return;
        }
        let data = {
            "process": "SaveBioData",
            "RID" : inBioRID,
            "title": $('#cbTitle').find(":selected").text(),
            "name": $("#txtName").val(),
            "surname": $("#txtSurname").val(),
            "DateBirth": $("#txtDateBirth").val(),
            "DateDeath": $("#txtDateDeath").val(),
            "DateBuried": $("#txtDateBuried").val(),
            "Token": $("#CBTokens").val(),
            "About": nicEditors.findEditor('txtAbout').getContent(),
            "updateID": appUserID
        };

        console.log(data);
        $.ajax({
            type:"POST",
            url:loginURL,
            dataType: "json",
            data: $.param(data),
            success: function (datad) {
                //console.log(datad[0]);
                let data = datad[0];
                if(isBoolen(data.flag)){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    loadMyPages();
                    loadTokens();
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error : OnError
        });
    }

    function onLoadBioData(inClient) {
        nProgress = parseInt(0);
        $("#frmBioData").removeClass("hidden");
        if($("#cbPages").val() == "0"){
                $("#divPicture").addClass("hidden");
                $("#divObituary").addClass("hidden");
                $("#divProgramme").addClass("hidden");
                $("#divFamily").addClass("hidden");
                $("#divService").addClass("hidden");
                
            }
        let data = {
            "process": "getBioData",
            "inID" : inClient
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessLoadBioData,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessLoadBioData(data) {
        $("#frmBioData").trigger("reset");
        nicEditors.findEditor('txtAbout').setContent('');
        //console.log(data);
        if(!jQuery.isEmptyObject(data)){
            let bData = data[0];
            inBioRID = bData.RID;
            $("#cbTitle").val(bData.Title).change();
            $("#txtName").val(bData.Name);
            $("#txtSurname").val(bData.Surname);
            $("#txtDateBirth").val(bData.DateBirth);
            $("#txtDateDeath").val(bData.DateDeath);
            $("#txtDateBuried").val(bData.DateFuneral);
            nicEditors.findEditor('txtAbout').setContent(bData.About);
            nProgress++;
            $("#divPicture").removeClass("hidden");
            $("#divObituary").removeClass("hidden");
            $("#divProgramme").removeClass("hidden");
            $("#divFamily").removeClass("hidden");
            $("#divService").removeClass("hidden");
        }
       
        loadDocs();
    }

//==================================================|
//------------ Picture Documents ------------------|
//==================================================|
var DTPageImage;
function tblDTImages() {
    var arrCols = [
        { "sTitle": "RID","bVisible" : false},
        { "sTitle": "Image Title" },
        { "sTitle": "Date Loaded" },
        { "sTitle": "Loaded by" },
        { "sTitle": "Preview" }
    ];
    DTPageImage = $("#tblImages").dataTable({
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

function onClickUploadImage() {
    if(inBioRID == 0){
        showToast('warning','tr',"Please select a page from the dropdown menu first","Upload Image");
        return;
    }

    if($("#cbImageType").val() == "0"){
        showToast('warning','tr',"Please select Image type","Upload Image");
        return;
    }

    if ($("#fileImage")[0].files.length == 0) {
        showToast('warning', 'tr', "Please select an image to upload", "Missing Image");
        return;
    }

    var formData = new FormData();

    formData.append('RID', inBioRID);
    formData.append('file', $('#fileImage')[0].files[0]);
    formData.append('imageType', $("#cbImageType").val());
    formData.append('updateID', appUserID);
    formData.append('process',"uploadPageImage");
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
            let data = JSON.parse(data1);
            if(data.flag){
                Swal.fire(data.title, data.msg, data.type);
                loadDocs();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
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

function loadDocs(){
    let data = {
        "process": "getPageImages",
        "inID": inBioRID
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
        success: onSuccessLoadDocs,
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

let strPath = "content/";
function onSuccessLoadDocs(data) {
    console.log(data);
    DTPageImage.fnClearTable();
    if (data && data.length > 0) {
        var arrData = new Array();
        var row;
        for (var i = 0; i < data.length; i++) {
            row = new Array();

            var item = data[i];
            row.push(item.RID);
            row.push(item.ImageType +' - '+item.PicNameOriginal);
            row.push(item.DateCreated);
            row.push(item.Name);
            row.push('<a target="_blank" alt="'+item.ImageType+'" href=" '+strPath+'' + item.PicName +'"> <img src="'+strPath+'' + item.PicName +'" width="60" height="60" /></a>');
            arrData.push(row);
        }
        DTPageImage.fnClearTable();
        DTPageImage.fnAddData(arrData);
        nProgress++;
    }
    onLoadObituaryData();
}

function OnDocRowClicked(event, objTR) {
    $(event.target).parent().parent().find("td").removeClass('selected');
    $(event.target).parent().find("td").addClass('selected');
    var rowData = DTClientDoc.fnGetData(objTR);
    if (rowData && rowData.length > 0) {
        var nRID = rowData[0];
        viewDocuments(nRID);
    }
}

function viewDocuments(inID) {
   console.log(arrDocuments);
    for (let i = 0; i < arrDocuments.length; i++) {
        if (inID == arrDocuments[i].docID) {
            let item = arrDocuments[i];
            $('#utxtFilename').html(item.originalName);
            $('#ucbDocStatus').val(item.status).change();
            $("#utxtDocSummary").val(item.summary);
        }
    }
    $("#editDocuments").modal({
        backdrop: 'static',
        keyboard: false
    });

}

//==================================================|
//------------  Obituary Data  --------------------|
//==================================================|

function onClickUpdateObituaryData(){

    if(  $("#cbPages").val() == "0"){
        showToast('warning','tr',"Please enter some obituary data","obituary ");
        return;
    }

    let data = {
        "process": "SaveObituaryData",
        "RID" : inBioRID,
        "Obituary": nicEditors.findEditor('txtObituary').getContent(),
        "updateID": appUserID
    };

    //console.log(data,nicEditors.findEditor('txtAbout').getContent());
    $.ajax({
        type:"POST",
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: function (datad) {
            //console.log(datad[0]);
            let data = datad[0];
            if(isBoolen(data.flag)){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
                //loadClients();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}

function onLoadObituaryData() {
    let data = {
        "process": "getObituaryData",
        "inID" : inBioRID
    };
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: onSuccessLoadObituaryData,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onSuccessLoadObituaryData(data) {
    nicEditors.findEditor('txtObituary').setContent('');
    //console.log(data);
    if(!jQuery.isEmptyObject(data)){
        nicEditors.findEditor('txtObituary').setContent(data[0].Obituary);
        nProgress++;
    }
    onLoadProgrammeData();
}

//==================================================|
//------------  Programme Data  --------------------|
//==================================================|

function onClickUpdateProgrammeData(){

    if(  $("#cbPages").val() == "0"){
        showToast('warning','tr',"Please enter some Programme data","obituary ");
        return;
    }

    let data = {
        "process": "SaveProgrammeData",
        "RID" : inBioRID,
        "Programme": nicEditors.findEditor('txtProgramme').getContent(),
        "updateID": appUserID
    };

//console.log(data,nicEditors.findEditor('txtAbout').getContent());
$.ajax({
    type:"POST",
    url:loginURL,
    dataType: "json",
    data: $.param(data),
    success: function (datad) {
        //console.log(datad[0]);
        let data = datad[0];
        if(isBoolen(data.flag)){
            Swal.fire(
                ''+data.title+'',
                ''+data.msg+'',
                ''+data.type+''
            );
            //loadClients();
        }else {
            showToast(data.type,'tr',data.msg,data.title);
        }
    },
    error : OnError
});
}

function onLoadProgrammeData() {
let data = {
    "process": "getProgrammeData",
    "inID" : inBioRID
};
$.ajax({
    type:"POST",
    beforeSend: function () {
        BlockUI();
    },
    url:"app_data/service.php",
    dataType: "json",
    data: $.param(data),
    success: onSuccessLoadProgrammeData,
    error: OnError,
    complete: function () {
        UnBlockUI();
    }
});
}

function onSuccessLoadProgrammeData(data) {
    
    nicEditors.findEditor('txtProgramme').setContent('');
    //console.log(data);
    if(!jQuery.isEmptyObject(data)){
        nicEditors.findEditor('txtProgramme').setContent(data[0].Programme);
        nProgress++;
    }

    onLoadContactData();
}

//==================================================|
//------------  Contact Data  --------------------|
//==================================================|
function onClickUpdateContactData(){
    if(inBioRID == 0){
        showToast('warning','tr',"Please select a page first","Contact Info ");
        return;
    }

    if(!$("#frmContact").valid())
        return;

    let data = {
        "process": "SaveContactData",
        "RID" : inBioRID,
        "title": $('#cbcTitle').find(":selected").text(),
        "name": $("#txtcName").val(),
        "surname": $("#txtcSurname").val(),
        "contact": $("#txtcContact").val(),
        "altContact": $("#txtAltContact").val(),
        "email": $("#txtEmail").val(),
        "voteThanks": nicEditors.findEditor('txtVoteThanks').getContent(),
        "updateID": appUserID
    };

    console.log(data);
    $.ajax({
        type:"POST",
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: function (datad) {
            //console.log(datad[0]);
            let data = datad[0];
            if(isBoolen(data.flag)){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
                //loadClients();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}

function onLoadContactData() {
    let data = {
        "process": "getContactData",
        "inID" : inBioRID
    };
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: onSuccessLoadContactData,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
    }
    
function onSuccessLoadContactData(data) {
    
    $("#frmContact").trigger("reset");
    nicEditors.findEditor('txtVoteThanks').setContent('');
    //console.log(data);
    if(!jQuery.isEmptyObject(data)){
        $("#cbcTitle").val(data[0].title).change();
        $("#txtcName").val(data[0].name);
        $("#txtcSurname").val(data[0].surname);
        $("#txtcContact").val(data[0].contact);
        $("#txtAltContact").val(data[0].altcontact);
        $("#txtEmail").val(data[0].email);
        nicEditors.findEditor('txtVoteThanks').setContent(data[0].votethanks);
        nProgress++;
    }

    onLoadLocationData();
}

//==================================================|
//------------  Location Data  --------------------|
//==================================================|
function onClickUpdateLocationData(){
    if(inBioRID == 0){
        showToast('warning','tr',"Please select a page first","Contact Info ");
        $("#cbPages").focus();
        return;
    }

    // if(!$("#frmContact").valid())
    //     return;

    let data = {
        "process": "SaveLocationData",
        "RID" : inBioRID,
        "HomeLocation": $('#txtHomeLocation').val(),
        "ServiceLocation": $("#txtServiceLocation").val(),
        "CemeteryLocation": $("#txtCemeteryLocation").val(),
        "Notes":nicEditors.findEditor('txtAdditionalNotes').getContent(),
        "updateID": appUserID
    };

    console.log(data);
    $.ajax({
        type:"POST",
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: function (datad) {
            //console.log(datad[0]);
            let data = datad[0];
            if(isBoolen(data.flag)){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
                //loadClients();
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}

function onLoadLocationData() {
    let data = {
        "process": "getLocationData",
        "inID" : inBioRID
    };
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: onSuccessLoadLocationData,
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
    }
    
function onSuccessLoadLocationData(data) {
    
    $("#txtHomeLocation").val("");
    $("#txtServiceLocation").val("");
    $("#txtCemeteryLocation").val("");
    nicEditors.findEditor('txtAdditionalNotes').setContent('');
    //console.log(data);
    if(!jQuery.isEmptyObject(data)){
        $("#txtHomeLocation").val(data[0].HomeLoc);
        $("#txtServiceLocation").val(data[0].ServiceLoc);
        $("#txtCemeteryLocation").val(data[0].CemeteryLoc);
        nicEditors.findEditor('txtAdditionalNotes').setContent(data[0].Notes);
        nProgress++;
    }

    CreateProgress();
}

function CreateProgress() {
    var cPerc =  Math.round((nProgress / 6) * 100);
    console.log(cPerc);
    $("#divProgress").html(
    '<div class="progress-bar progress-bar-striped progress-bar-animated bg-primary" '+
    '    role="progressbar" '+
    '    style="width: '+cPerc+'%" '+
    '    aria-valuenow="'+nProgress+'" '+
    '    aria-valuemin="0" '+
    '    aria-valuemax="6" '+
    '    > '+cPerc+'% complete  ('+nProgress+'/6) </div> '
    );
}