$(document).ready(function () {

    //Add Record
    $("#btnSignup").on("click touchstart", function (event) { event.preventDefault(); onClickSignup(0); });
    //Add Record
    $("#cbRepresentation").on("change", function (event) { event.preventDefault(); onChangeRep(this.value); });


    $.validator.addMethod("verDropdown",
    function (value, element, arg) {
            return arg !== value;

        }, "* Required"
    );
    //Validate employee data
    $("#frmSignUp").validate({
        onkeyup: false,
        rules: {
            "txtName": { required: true },
            "txtContact": { required: true,number: true },
            "txtEmail": { required: true },
            //"txtAddress": { required: true },
            "cbRepresentation": { verDropdown: '0' }
        },
        messages: {
            "txtName": { required: " * Required" },
            "txtContact": { 
                required: " * Required",
                number: " * Please enter a valid contact nyumber e.g. 0821234567" 
            },
            "txtEmail": { required: " * Required", email: " * Enter valid email" },
            //"txtAddress": { required: " * Required" },
            "cbRepresentation": { verDropdown: "* Required" },

        }
    });

    $("#txtAddress").keypress(function () {
        AutoCompleteGEO("#txtAddress", "addressGeoValue");
        console.log("Monty 123456");
    });

    $(document).on("click", ".addressGeoValue", function (selection) { GEOSelect(selection, "txtAddress"); });

});

function onChangeRep(inStatus) {

    inStatus == "2" ? $('#divCompany').show() : $('#divCompany').hide()
}
//================================================/
//************* Sign ******************
//================================================/

function onClickSignup() {

    var bDone = true;
    bDone = $("#frmSignUp").valid();

    if (!bDone) {
        //showToast('warning', 'tr', "Please complete all required fields on this page", "In-Complete Form");
        return;
    }

    var data = {

        "RID": 0,
        "Name": $('#txtName').val(),
        "Contact": $('#txtContact').val(),
        "Email": $('#txtEmail').val(),
        "Address": $("#txtAddress").val(),
        "Company": $("#txtCompany").val(),
        "Representation": $("#cbRepresentation").val(),
        "update_id": 0,
        "process": SignUp
    };

    console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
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
                $("#frmSignUp").trigger("reset");
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error : OnError
    });
}
